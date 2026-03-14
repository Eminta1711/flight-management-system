import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

// Helper function to generate booking reference
const generateBookingReference = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = 'SL'; // SkyLux prefix
    for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

// ==========================================
// BOOKING ROUTES
// ==========================================

// Create a new booking with passengers
router.post('/', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { flight_id, user_email, passengers } = req.body;
        const booking_reference = generateBookingReference();
        const passenger_count = passengers.length;

        // Create booking
        const [bookingResult] = await connection.execute(
            `INSERT INTO bookings (booking_reference, flight_id, user_email, passenger_count, status) 
             VALUES (?, ?, ?, ?, 'Confirmed')`,
            [booking_reference, flight_id, user_email, passenger_count]
        );
        const booking_id = bookingResult.insertId;

        // Insert passengers
        const passengerIds = [];
        for (const passenger of passengers) {
            const [passengerResult] = await connection.execute(
                `INSERT INTO passengers (booking_id, flight_id, first_name, last_name, email, phone, seat_class, seat_number, seat_price) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    booking_id,
                    flight_id,
                    passenger.firstName,
                    passenger.lastName,
                    passenger.email || null,
                    passenger.phone || null,
                    passenger.seatClass || 'Economy',
                    passenger.seatNumber || null,
                    passenger.seatPrice || 0
                ]
            );
            passengerIds.push({ 
                tempId: passenger.id, 
                dbId: passengerResult.insertId,
                ...passenger 
            });
        }

        await connection.commit();

        res.status(201).json({
            success: true,
            booking_id,
            booking_reference,
            passenger_count,
            passengers: passengerIds
        });
    } catch (error) {
        await connection.rollback();
        console.error('Error creating booking:', error);
        res.status(500).json({ error: 'Failed to create booking', details: error.message });
    } finally {
        connection.release();
    }
});

// Get booking by reference
router.get('/reference/:reference', async (req, res) => {
    try {
        const [bookings] = await pool.execute(
            `SELECT b.*, f.flight_number, f.departure_date, f.departure_time, f.arrival_time,
                    f.start_airport, f.end_airport
             FROM bookings b
             JOIN flights f ON b.flight_id = f.id
             WHERE b.booking_reference = ?`,
            [req.params.reference]
        );

        if (bookings.length === 0) {
            return res.status(404).json({ error: 'Booking not found' });
        }

        const booking = bookings[0];

        // Get passengers
        const [passengers] = await pool.execute(
            `SELECT * FROM passengers WHERE booking_id = ?`,
            [booking.id]
        );

        // Get passenger food orders
        for (const passenger of passengers) {
            const [foodOrders] = await pool.execute(
                `SELECT pfo.*, fm.name as food_name, fm.category 
                 FROM passenger_food_orders pfo
                 JOIN food_menu fm ON pfo.food_id = fm.id
                 WHERE pfo.passenger_id = ?`,
                [passenger.id]
            );
            passenger.foodOrders = foodOrders;

            // Get hotel bookings
            const [hotels] = await pool.execute(
                `SELECT ph.*, h.name as hotel_name, h.rating
                 FROM passenger_hotels ph
                 JOIN hotels h ON ph.hotel_id = h.id
                 WHERE ph.passenger_id = ?`,
                [passenger.id]
            );
            
            // Get hotel food orders for each hotel booking
            for (const hotel of hotels) {
                const [hotelFood] = await pool.execute(
                    `SELECT phfo.*, hfm.name as food_name, hfm.category
                     FROM passenger_hotel_food_orders phfo
                     JOIN hotel_food_menu hfm ON phfo.hotel_food_id = hfm.id
                     WHERE phfo.passenger_hotel_id = ?`,
                    [hotel.id]
                );
                hotel.foodOrders = hotelFood;
            }
            passenger.hotels = hotels;

            // Get billing
            const [billing] = await pool.execute(
                `SELECT * FROM passenger_billing WHERE passenger_id = ?`,
                [passenger.id]
            );
            passenger.billing = billing[0] || null;
        }

        // Get booking billing
        const [bookingBilling] = await pool.execute(
            `SELECT * FROM booking_billing WHERE booking_id = ?`,
            [booking.id]
        );

        res.json({
            ...booking,
            passengers,
            billing: bookingBilling[0] || null
        });
    } catch (error) {
        console.error('Error fetching booking:', error);
        res.status(500).json({ error: 'Failed to fetch booking', details: error.message });
    }
});

// Get all bookings
router.get('/', async (req, res) => {
    try {
        const [bookings] = await pool.execute(
            `SELECT b.*, f.flight_number, f.departure_date, f.departure_time,
                    f.start_airport, f.end_airport, bb.grand_total
             FROM bookings b
             JOIN flights f ON b.flight_id = f.id
             LEFT JOIN booking_billing bb ON b.id = bb.booking_id
             ORDER BY b.created_at DESC`
        );
        res.json(bookings);
    } catch (error) {
        console.error('Error fetching bookings:', error);
        res.status(500).json({ error: 'Failed to fetch bookings', details: error.message });
    }
});

// ==========================================
// PASSENGER FOOD ORDERS
// ==========================================

// Add food orders for a passenger
router.post('/passengers/:passengerId/food', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { passengerId } = req.params;
        const { foodOrders } = req.body; // Array of { food_id, quantity }

        // Clear existing food orders
        await connection.execute(
            'DELETE FROM passenger_food_orders WHERE passenger_id = ?',
            [passengerId]
        );

        // Insert new food orders
        for (const order of foodOrders) {
            // Get food price
            const [food] = await connection.execute(
                'SELECT price FROM food_menu WHERE id = ?',
                [order.food_id]
            );

            if (food.length > 0) {
                await connection.execute(
                    `INSERT INTO passenger_food_orders (passenger_id, food_id, quantity, unit_price) 
                     VALUES (?, ?, ?, ?)`,
                    [passengerId, order.food_id, order.quantity || 1, food[0].price]
                );
            }
        }

        // Update passenger billing
        await connection.execute('CALL sp_update_passenger_billing(?)', [passengerId]);

        // Get booking_id and update booking billing
        const [passenger] = await connection.execute(
            'SELECT booking_id FROM passengers WHERE id = ?',
            [passengerId]
        );
        if (passenger.length > 0) {
            await connection.execute('CALL sp_update_booking_billing(?)', [passenger[0].booking_id]);
        }

        await connection.commit();

        res.json({ success: true, message: 'Food orders saved' });
    } catch (error) {
        await connection.rollback();
        console.error('Error saving food orders:', error);
        res.status(500).json({ error: 'Failed to save food orders', details: error.message });
    } finally {
        connection.release();
    }
});

// ==========================================
// PASSENGER HOTEL BOOKINGS
// ==========================================

// Add hotel booking for a passenger
router.post('/passengers/:passengerId/hotel', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { passengerId } = req.params;
        const { hotel_id, room_type, check_in_date, check_out_date, nights } = req.body;

        // Get hotel price
        const [hotel] = await connection.execute(
            'SELECT price_per_night FROM hotels WHERE id = ?',
            [hotel_id]
        );

        if (hotel.length === 0) {
            return res.status(404).json({ error: 'Hotel not found' });
        }

        // Clear existing hotel for this passenger (one hotel per passenger)
        await connection.execute(
            'DELETE FROM passenger_hotels WHERE passenger_id = ?',
            [passengerId]
        );

        // Insert hotel booking
        const [result] = await connection.execute(
            `INSERT INTO passenger_hotels (passenger_id, hotel_id, room_type, check_in_date, check_out_date, nights, price_per_night) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [passengerId, hotel_id, room_type || 'Standard', check_in_date, check_out_date, nights || 1, hotel[0].price_per_night]
        );

        // Update passenger billing
        await connection.execute('CALL sp_update_passenger_billing(?)', [passengerId]);

        // Update booking billing
        const [passenger] = await connection.execute(
            'SELECT booking_id FROM passengers WHERE id = ?',
            [passengerId]
        );
        if (passenger.length > 0) {
            await connection.execute('CALL sp_update_booking_billing(?)', [passenger[0].booking_id]);
        }

        await connection.commit();

        res.json({ success: true, passenger_hotel_id: result.insertId });
    } catch (error) {
        await connection.rollback();
        console.error('Error saving hotel booking:', error);
        res.status(500).json({ error: 'Failed to save hotel booking', details: error.message });
    } finally {
        connection.release();
    }
});

// Add hotel food orders
router.post('/passenger-hotels/:passengerHotelId/food', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { passengerHotelId } = req.params;
        const { foodOrders } = req.body; // Array of { hotel_food_id, quantity }

        // Clear existing hotel food orders
        await connection.execute(
            'DELETE FROM passenger_hotel_food_orders WHERE passenger_hotel_id = ?',
            [passengerHotelId]
        );

        // Insert new hotel food orders
        for (const order of foodOrders) {
            const [food] = await connection.execute(
                'SELECT price FROM hotel_food_menu WHERE id = ?',
                [order.hotel_food_id]
            );

            if (food.length > 0) {
                await connection.execute(
                    `INSERT INTO passenger_hotel_food_orders (passenger_hotel_id, hotel_food_id, quantity, unit_price) 
                     VALUES (?, ?, ?, ?)`,
                    [passengerHotelId, order.hotel_food_id, order.quantity || 1, food[0].price]
                );
            }
        }

        // Get passenger_id and update billing
        const [hotelBooking] = await connection.execute(
            'SELECT passenger_id FROM passenger_hotels WHERE id = ?',
            [passengerHotelId]
        );

        if (hotelBooking.length > 0) {
            await connection.execute('CALL sp_update_passenger_billing(?)', [hotelBooking[0].passenger_id]);

            const [passenger] = await connection.execute(
                'SELECT booking_id FROM passengers WHERE id = ?',
                [hotelBooking[0].passenger_id]
            );
            if (passenger.length > 0) {
                await connection.execute('CALL sp_update_booking_billing(?)', [passenger[0].booking_id]);
            }
        }

        await connection.commit();

        res.json({ success: true, message: 'Hotel food orders saved' });
    } catch (error) {
        await connection.rollback();
        console.error('Error saving hotel food orders:', error);
        res.status(500).json({ error: 'Failed to save hotel food orders', details: error.message });
    } finally {
        connection.release();
    }
});

// ==========================================
// PAYMENT & BILLING
// ==========================================

// Process payment for booking
router.post('/:bookingId/pay', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { bookingId } = req.params;
        const { payment_method } = req.body;

        // Update booking status
        await connection.execute(
            `UPDATE bookings SET status = 'Confirmed' WHERE id = ?`,
            [bookingId]
        );

        // Update booking billing
        await connection.execute(
            `UPDATE booking_billing SET payment_status = 'Paid', payment_method = ?, paid_at = NOW() WHERE booking_id = ?`,
            [payment_method || 'Card', bookingId]
        );

        // Update passenger billings
        await connection.execute(
            `UPDATE passenger_billing pb
             JOIN passengers p ON pb.passenger_id = p.id
             SET pb.payment_status = 'Paid', pb.payment_method = ?, pb.paid_at = NOW()
             WHERE p.booking_id = ?`,
            [payment_method || 'Card', bookingId]
        );

        await connection.commit();

        // Get updated billing info
        const [billing] = await pool.execute(
            'SELECT * FROM booking_billing WHERE booking_id = ?',
            [bookingId]
        );

        res.json({ success: true, billing: billing[0] });
    } catch (error) {
        await connection.rollback();
        console.error('Error processing payment:', error);
        res.status(500).json({ error: 'Failed to process payment', details: error.message });
    } finally {
        connection.release();
    }
});

// Get billing summary for booking
router.get('/:bookingId/billing', async (req, res) => {
    try {
        const { bookingId } = req.params;

        const [bookingBilling] = await pool.execute(
            'SELECT * FROM booking_billing WHERE booking_id = ?',
            [bookingId]
        );

        const [passengerBillings] = await pool.execute(
            `SELECT pb.*, CONCAT(p.first_name, ' ', p.last_name) as passenger_name
             FROM passenger_billing pb
             JOIN passengers p ON pb.passenger_id = p.id
             WHERE p.booking_id = ?`,
            [bookingId]
        );

        res.json({
            booking_billing: bookingBilling[0] || null,
            passenger_billings: passengerBillings
        });
    } catch (error) {
        console.error('Error fetching billing:', error);
        res.status(500).json({ error: 'Failed to fetch billing', details: error.message });
    }
});

// ==========================================
// MENU ROUTES (Food & Hotels)
// ==========================================

// Get food menu
router.get('/menu/food', async (req, res) => {
    try {
        const [foods] = await pool.execute(
            'SELECT * FROM food_menu WHERE is_available = TRUE ORDER BY category, name'
        );
        res.json(foods);
    } catch (error) {
        console.error('Error fetching food menu:', error);
        res.status(500).json({ error: 'Failed to fetch food menu', details: error.message });
    }
});

// Get hotels
router.get('/menu/hotels', async (req, res) => {
    try {
        const [hotels] = await pool.execute(
            'SELECT * FROM hotels WHERE is_available = TRUE ORDER BY rating DESC'
        );
        res.json(hotels);
    } catch (error) {
        console.error('Error fetching hotels:', error);
        res.status(500).json({ error: 'Failed to fetch hotels', details: error.message });
    }
});

// Get hotel food menu
router.get('/menu/hotel-food', async (req, res) => {
    try {
        const [foods] = await pool.execute(
            'SELECT * FROM hotel_food_menu WHERE is_available = TRUE ORDER BY category, name'
        );
        res.json(foods);
    } catch (error) {
        console.error('Error fetching hotel food menu:', error);
        res.status(500).json({ error: 'Failed to fetch hotel food menu', details: error.message });
    }
});

// ==========================================
// COMPLETE BOOKING (Single endpoint)
// ==========================================

// Save complete booking with all selections
router.post('/complete', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { 
            flight_id, 
            user_email, 
            passengers,  // Array with all selections
            payment_method 
        } = req.body;

        // Helper to convert seat class names to DB ENUM values
        const convertSeatClass = (seatClass) => {
            if (!seatClass) return 'Economy';
            const classMap = {
                'Economy Class': 'Economy',
                'economy class': 'Economy',
                'economy': 'Economy',
                'Business Class': 'Business',
                'business class': 'Business',
                'business': 'Business',
                'First Class': 'First',
                'first class': 'First',
                'first': 'First'
            };
            return classMap[seatClass] || seatClass.replace(' Class', '').trim() || 'Economy';
        };

        // Helper to ensure numeric values
        const toNumber = (val) => {
            const num = parseFloat(val);
            return isNaN(num) ? 0 : num;
        };

        const booking_reference = generateBookingReference();
        const passenger_count = passengers.length;

        // Create booking
        const [bookingResult] = await connection.execute(
            `INSERT INTO bookings (booking_reference, flight_id, user_email, passenger_count, status) 
             VALUES (?, ?, ?, ?, 'Confirmed')`,
            [booking_reference, flight_id, user_email, passenger_count]
        );
        const booking_id = bookingResult.insertId;

        let totalSeatsPrice = 0;
        let totalFoodPrice = 0;
        let totalHotelPrice = 0;
        let totalHotelFoodPrice = 0;

        // Process each passenger
        for (const passenger of passengers) {
            const seatPrice = toNumber(passenger.seatPrice);
            const seatClass = convertSeatClass(passenger.seatClass);
            const connectingSeatPrice = toNumber(passenger.connectingSeatPrice);
            const connectingSeatClass = passenger.connectingSeatClass ? convertSeatClass(passenger.connectingSeatClass) : null;

            // Insert passenger
            const [passengerResult] = await connection.execute(
                `INSERT INTO passengers (booking_id, flight_id, first_name, last_name, email, phone, seat_class, seat_number, seat_price, connecting_seat_number, connecting_seat_class, connecting_seat_price) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    booking_id,
                    flight_id,
                    passenger.firstName,
                    passenger.lastName,
                    passenger.email || user_email,
                    passenger.phone || null,
                    seatClass,
                    passenger.seatNumber || null,
                    seatPrice,
                    passenger.connectingSeat || null,
                    connectingSeatClass,
                    connectingSeatPrice
                ]
            );
            const passenger_id = passengerResult.insertId;
            totalSeatsPrice += seatPrice;

            // Insert food orders
            let passengerFoodTotal = 0;
            if (passenger.foodOrders && passenger.foodOrders.length > 0) {
                for (const food of passenger.foodOrders) {
                    const unitPrice = toNumber(food.price);
                    const quantity = Math.max(1, parseInt(food.quantity) || 1);
                    await connection.execute(
                        `INSERT INTO passenger_food_orders (passenger_id, food_id, quantity, unit_price) 
                         VALUES (?, ?, ?, ?)`,
                        [passenger_id, food.food_id || food.id, quantity, unitPrice]
                    );
                    passengerFoodTotal += unitPrice * quantity;
                }
            }
            totalFoodPrice += passengerFoodTotal;

            // Insert hotel booking
            let passengerHotelTotal = 0;
            let passenger_hotel_id = null;
            if (passenger.hotel) {
                const hotelPrice = toNumber(passenger.hotel.price || passenger.hotel.pricePerNight);
                const nights = Math.max(1, parseInt(passenger.hotel.nights) || 1);
                passengerHotelTotal = hotelPrice * nights;

                const [hotelResult] = await connection.execute(
                    `INSERT INTO passenger_hotels (passenger_id, hotel_id, room_type, check_in_date, check_out_date, nights, price_per_night) 
                     VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [
                        passenger_id, 
                        passenger.hotel.hotel_id || passenger.hotel.id, 
                        passenger.hotel.roomType || 'Standard',
                        passenger.hotel.checkIn || null,
                        passenger.hotel.checkOut || null,
                        nights,
                        hotelPrice
                    ]
                );
                passenger_hotel_id = hotelResult.insertId;
            }
            totalHotelPrice += passengerHotelTotal;

            // Insert hotel food orders
            let passengerHotelFoodTotal = 0;
            if (passenger_hotel_id && passenger.hotelFoodOrders && passenger.hotelFoodOrders.length > 0) {
                for (const food of passenger.hotelFoodOrders) {
                    const unitPrice = toNumber(food.price);
                    const quantity = Math.max(1, parseInt(food.quantity) || 1);
                    await connection.execute(
                        `INSERT INTO passenger_hotel_food_orders (passenger_hotel_id, hotel_food_id, quantity, unit_price) 
                         VALUES (?, ?, ?, ?)`,
                        [passenger_hotel_id, food.hotel_food_id || food.id, quantity, unitPrice]
                    );
                    passengerHotelFoodTotal += unitPrice * quantity;
                }
            }
            totalHotelFoodPrice += passengerHotelFoodTotal;

            // Create passenger billing
            const passengerSubtotal = seatPrice + passengerFoodTotal + passengerHotelTotal + passengerHotelFoodTotal;
            await connection.execute(
                `INSERT INTO passenger_billing (passenger_id, seat_price, food_total, hotel_total, hotel_food_total, payment_status, payment_method, paid_at) 
                 VALUES (?, ?, ?, ?, ?, 'Paid', ?, NOW())`,
                [passenger_id, seatPrice, passengerFoodTotal, passengerHotelTotal, passengerHotelFoodTotal, payment_method || 'Card']
            );
        }

        // Create booking billing
        const subtotal = totalSeatsPrice + totalFoodPrice + totalHotelPrice + totalHotelFoodPrice;
        const taxAmount = subtotal * 0.1120;
        const grandTotal = subtotal + taxAmount;

        await connection.execute(
            `INSERT INTO booking_billing (booking_id, total_seats_price, total_food_price, total_hotel_price, total_hotel_food_price, subtotal, tax_amount, grand_total, payment_status, payment_method, paid_at) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Paid', ?, NOW())`,
            [booking_id, totalSeatsPrice, totalFoodPrice, totalHotelPrice, totalHotelFoodPrice, subtotal, taxAmount, grandTotal, payment_method || 'Card']
        );

        await connection.commit();

        res.status(201).json({
            success: true,
            booking_id,
            booking_reference,
            passenger_count,
            billing: {
                total_seats_price: totalSeatsPrice,
                total_food_price: totalFoodPrice,
                total_hotel_price: totalHotelPrice,
                total_hotel_food_price: totalHotelFoodPrice,
                subtotal,
                tax_amount: taxAmount,
                grand_total: grandTotal
            }
        });
    } catch (error) {
        await connection.rollback();
        console.error('Error completing booking:', error);
        res.status(500).json({ error: 'Failed to complete booking', details: error.message });
    } finally {
        connection.release();
    }
});

// ==========================================
// ADMIN: GET ALL PASSENGERS WITH DETAILS
// ==========================================
router.get('/admin/passengers', async (req, res) => {
    try {
        const [passengers] = await pool.execute(`
            SELECT 
                p.id,
                p.booking_id,
                p.flight_id,
                p.first_name,
                p.last_name,
                p.email,
                p.phone,
                p.seat_class,
                p.seat_number,
                p.seat_price,
                p.connecting_seat_number,
                p.connecting_seat_class,
                p.connecting_seat_price,
                p.created_at,
                b.booking_reference,
                b.status as booking_status,
                f.flight_number,
                f.start_airport,
                f.end_airport,
                f.departure_date,
                f.standby_airport,
                f.connecting_flight_number,
                pb.food_total,
                pb.hotel_total,
                pb.hotel_food_total,
                pb.total_amount,
                pb.payment_status
            FROM passengers p
            JOIN bookings b ON p.booking_id = b.id
            JOIN flights f ON p.flight_id = f.id
            LEFT JOIN passenger_billing pb ON p.id = pb.passenger_id
            ORDER BY p.created_at DESC
        `);

        // Get food orders, hotel bookings, and hotel food for each passenger
        for (const passenger of passengers) {
            // Get flight food orders
            const [foodOrders] = await pool.execute(`
                SELECT pfo.*, fm.name as food_name, fm.category, fm.price as menu_price
                FROM passenger_food_orders pfo
                JOIN food_menu fm ON pfo.food_id = fm.id
                WHERE pfo.passenger_id = ?
            `, [passenger.id]);
            passenger.food_orders = foodOrders;

            // Get hotel bookings
            const [hotels] = await pool.execute(`
                SELECT ph.*, h.name as hotel_name, h.rating
                FROM passenger_hotels ph
                JOIN hotels h ON ph.hotel_id = h.id
                WHERE ph.passenger_id = ?
            `, [passenger.id]);

            // Get hotel food orders for each hotel
            for (const hotel of hotels) {
                const [hotelFood] = await pool.execute(`
                    SELECT phfo.*, hfm.name as food_name, hfm.category
                    FROM passenger_hotel_food_orders phfo
                    JOIN hotel_food_menu hfm ON phfo.hotel_food_id = hfm.id
                    WHERE phfo.passenger_hotel_id = ?
                `, [hotel.id]);
                hotel.food_orders = hotelFood;
            }
            passenger.hotels = hotels;
        }

        res.json(passengers);
    } catch (error) {
        console.error('Error fetching passengers:', error);
        res.status(500).json({ error: 'Failed to fetch passengers', details: error.message });
    }
});

// ==========================================
// ADMIN: GET ALL BOOKINGS WITH FULL DETAILS
// ==========================================
router.get('/admin/bookings', async (req, res) => {
    try {
        const [bookings] = await pool.execute(`
            SELECT 
                b.*,
                f.flight_number,
                f.start_airport,
                f.end_airport,
                f.departure_date,
                f.departure_time,
                bb.total_seats_price,
                bb.total_food_price,
                bb.total_hotel_price,
                bb.total_hotel_food_price,
                bb.subtotal,
                bb.tax_amount,
                bb.grand_total,
                bb.payment_status,
                bb.payment_method
            FROM bookings b
            JOIN flights f ON b.flight_id = f.id
            LEFT JOIN booking_billing bb ON b.id = bb.booking_id
            ORDER BY b.created_at DESC
        `);

        // Get passengers for each booking
        for (const booking of bookings) {
            const [passengers] = await pool.execute(`
                SELECT 
                    p.*,
                    pb.food_total,
                    pb.hotel_total,
                    pb.hotel_food_total,
                    pb.total_amount as passenger_total
                FROM passengers p
                LEFT JOIN passenger_billing pb ON p.id = pb.passenger_id
                WHERE p.booking_id = ?
            `, [booking.id]);

            for (const passenger of passengers) {
                // Get food orders
                const [foodOrders] = await pool.execute(`
                    SELECT pfo.*, fm.name as food_name, fm.category
                    FROM passenger_food_orders pfo
                    JOIN food_menu fm ON pfo.food_id = fm.id
                    WHERE pfo.passenger_id = ?
                `, [passenger.id]);
                passenger.food_orders = foodOrders;

                // Get hotel bookings
                const [hotels] = await pool.execute(`
                    SELECT ph.*, h.name as hotel_name, h.rating
                    FROM passenger_hotels ph
                    JOIN hotels h ON ph.hotel_id = h.id
                    WHERE ph.passenger_id = ?
                `, [passenger.id]);

                for (const hotel of hotels) {
                    const [hotelFood] = await pool.execute(`
                        SELECT phfo.*, hfm.name as food_name, hfm.category
                        FROM passenger_hotel_food_orders phfo
                        JOIN hotel_food_menu hfm ON phfo.hotel_food_id = hfm.id
                        WHERE phfo.passenger_hotel_id = ?
                    `, [hotel.id]);
                    hotel.food_orders = hotelFood;
                }
                passenger.hotels = hotels;
            }
            booking.passengers = passengers;
        }

        res.json(bookings);
    } catch (error) {
        console.error('Error fetching bookings:', error);
        res.status(500).json({ error: 'Failed to fetch bookings', details: error.message });
    }
});

// ==========================================
// ADMIN: UPDATE PASSENGER
// ==========================================
router.put('/admin/passengers/:id', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { id } = req.params;
        const { first_name, last_name, email, phone, seat_class, seat_number, seat_price, connecting_seat_number, connecting_seat_class, connecting_seat_price } = req.body;

        await connection.execute(`
            UPDATE passengers 
            SET first_name = ?, last_name = ?, email = ?, phone = ?, seat_class = ?, seat_number = ?, seat_price = ?,
                connecting_seat_number = ?, connecting_seat_class = ?, connecting_seat_price = ?
            WHERE id = ?
        `, [first_name, last_name, email, phone, seat_class, seat_number, seat_price, connecting_seat_number || null, connecting_seat_class || null, connecting_seat_price || 0, id]);

        // Update billing if seat price changed
        if (seat_price !== undefined) {
            await connection.execute(`
                UPDATE passenger_billing SET seat_price = ? WHERE passenger_id = ?
            `, [seat_price, id]);
        }

        await connection.commit();
        res.json({ success: true, message: 'Passenger updated successfully' });
    } catch (error) {
        await connection.rollback();
        console.error('Error updating passenger:', error);
        res.status(500).json({ error: 'Failed to update passenger', details: error.message });
    } finally {
        connection.release();
    }
});

// ==========================================
// ADMIN: DELETE PASSENGER
// ==========================================
router.delete('/admin/passengers/:id', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { id } = req.params;

        // Get booking_id before deleting
        const [passenger] = await connection.execute(
            'SELECT booking_id FROM passengers WHERE id = ?',
            [id]
        );

        if (passenger.length === 0) {
            return res.status(404).json({ error: 'Passenger not found' });
        }

        const bookingId = passenger[0].booking_id;

        // Delete passenger (cascades to food orders, hotel bookings, billing)
        await connection.execute('DELETE FROM passengers WHERE id = ?', [id]);

        // Update booking passenger count
        await connection.execute(`
            UPDATE bookings 
            SET passenger_count = passenger_count - 1 
            WHERE id = ?
        `, [bookingId]);

        // Recalculate booking billing
        const [remainingPassengers] = await connection.execute(
            'SELECT COUNT(*) as count FROM passengers WHERE booking_id = ?',
            [bookingId]
        );

        if (remainingPassengers[0].count === 0) {
            // Delete booking if no passengers left
            await connection.execute('DELETE FROM bookings WHERE id = ?', [bookingId]);
        } else {
            // Recalculate booking billing from remaining passenger billings
            await connection.execute(`
                UPDATE booking_billing bb
                SET 
                    total_seats_price = (SELECT COALESCE(SUM(seat_price), 0) FROM passenger_billing pb JOIN passengers p ON pb.passenger_id = p.id WHERE p.booking_id = ?),
                    total_food_price = (SELECT COALESCE(SUM(food_total), 0) FROM passenger_billing pb JOIN passengers p ON pb.passenger_id = p.id WHERE p.booking_id = ?),
                    total_hotel_price = (SELECT COALESCE(SUM(hotel_total), 0) FROM passenger_billing pb JOIN passengers p ON pb.passenger_id = p.id WHERE p.booking_id = ?),
                    total_hotel_food_price = (SELECT COALESCE(SUM(hotel_food_total), 0) FROM passenger_billing pb JOIN passengers p ON pb.passenger_id = p.id WHERE p.booking_id = ?)
                WHERE bb.booking_id = ?
            `, [bookingId, bookingId, bookingId, bookingId, bookingId]);
        }

        await connection.commit();
        res.json({ success: true, message: 'Passenger deleted successfully' });
    } catch (error) {
        await connection.rollback();
        console.error('Error deleting passenger:', error);
        res.status(500).json({ error: 'Failed to delete passenger', details: error.message });
    } finally {
        connection.release();
    }
});

// ==========================================
// ADMIN: UPDATE BOOKING
// ==========================================
router.put('/admin/bookings/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { status, user_email } = req.body;

        await pool.execute(`
            UPDATE bookings SET status = ?, user_email = ? WHERE id = ?
        `, [status, user_email, id]);

        res.json({ success: true, message: 'Booking updated successfully' });
    } catch (error) {
        console.error('Error updating booking:', error);
        res.status(500).json({ error: 'Failed to update booking', details: error.message });
    }
});

// ==========================================
// ADMIN: DELETE BOOKING
// ==========================================
router.delete('/admin/bookings/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // Delete booking (cascades to passengers, food orders, hotels, billing)
        await pool.execute('DELETE FROM bookings WHERE id = ?', [id]);

        res.json({ success: true, message: 'Booking deleted successfully' });
    } catch (error) {
        console.error('Error deleting booking:', error);
        res.status(500).json({ error: 'Failed to delete booking', details: error.message });
    }
});

// ==========================================
// ADMIN: UPDATE PASSENGER FOOD ORDERS
// ==========================================
router.put('/admin/passengers/:id/food', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { id } = req.params;
        const { foodOrders } = req.body;

        // Clear existing food orders
        await connection.execute(
            'DELETE FROM passenger_food_orders WHERE passenger_id = ?',
            [id]
        );

        // Insert new food orders
        let foodTotal = 0;
        for (const order of foodOrders) {
            const unitPrice = order.unit_price || order.price;
            const quantity = order.quantity || 1;
            await connection.execute(`
                INSERT INTO passenger_food_orders (passenger_id, food_id, quantity, unit_price)
                VALUES (?, ?, ?, ?)
            `, [id, order.food_id, quantity, unitPrice]);
            foodTotal += unitPrice * quantity;
        }

        // Update billing
        await connection.execute(
            'UPDATE passenger_billing SET food_total = ? WHERE passenger_id = ?',
            [foodTotal, id]
        );

        await connection.commit();
        res.json({ success: true, message: 'Food orders updated successfully' });
    } catch (error) {
        await connection.rollback();
        console.error('Error updating food orders:', error);
        res.status(500).json({ error: 'Failed to update food orders', details: error.message });
    } finally {
        connection.release();
    }
});

// ==========================================
// ADMIN: UPDATE PASSENGER HOTEL
// ==========================================
router.put('/admin/passengers/:id/hotel', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { id } = req.params;
        const { hotel_id, room_type, nights, price_per_night, hotelFoodOrders } = req.body;

        // Clear existing hotel and hotel food orders
        await connection.execute(
            'DELETE FROM passenger_hotels WHERE passenger_id = ?',
            [id]
        );

        let hotelTotal = 0;
        let hotelFoodTotal = 0;

        if (hotel_id) {
            // Insert new hotel booking
            const [result] = await connection.execute(`
                INSERT INTO passenger_hotels (passenger_id, hotel_id, room_type, nights, price_per_night)
                VALUES (?, ?, ?, ?, ?)
            `, [id, hotel_id, room_type || 'Standard', nights || 1, price_per_night]);

            hotelTotal = (price_per_night || 0) * (nights || 1);
            const passengerHotelId = result.insertId;

            // Insert hotel food orders if provided
            if (hotelFoodOrders && hotelFoodOrders.length > 0) {
                for (const food of hotelFoodOrders) {
                    const unitPrice = food.unit_price || food.price;
                    const quantity = food.quantity || 1;
                    await connection.execute(`
                        INSERT INTO passenger_hotel_food_orders (passenger_hotel_id, hotel_food_id, quantity, unit_price)
                        VALUES (?, ?, ?, ?)
                    `, [passengerHotelId, food.hotel_food_id, quantity, unitPrice]);
                    hotelFoodTotal += unitPrice * quantity;
                }
            }
        }

        // Update billing
        await connection.execute(
            'UPDATE passenger_billing SET hotel_total = ?, hotel_food_total = ? WHERE passenger_id = ?',
            [hotelTotal, hotelFoodTotal, id]
        );

        await connection.commit();
        res.json({ success: true, message: 'Hotel booking updated successfully' });
    } catch (error) {
        await connection.rollback();
        console.error('Error updating hotel:', error);
        res.status(500).json({ error: 'Failed to update hotel', details: error.message });
    } finally {
        connection.release();
    }
});

export default router;
