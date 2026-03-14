-- ============================================
-- SKY LUX AIRLINES BOOKING SYSTEM SCHEMA
-- ============================================

-- ============================================
-- BOOKINGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_reference VARCHAR(20) NOT NULL UNIQUE,
    flight_id INT NOT NULL,
    user_email VARCHAR(100),
    passenger_count INT NOT NULL DEFAULT 1,
    status ENUM('Pending', 'Confirmed', 'Cancelled', 'Completed') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE
);

-- ============================================
-- PASSENGERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS passengers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    flight_id INT NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    seat_class ENUM('Economy', 'Business', 'First') NOT NULL DEFAULT 'Economy',
    seat_number VARCHAR(10),
    seat_price DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE
);

-- ============================================
-- FOOD MENU
-- ============================================
CREATE TABLE IF NOT EXISTS food_menu (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    category ENUM('Main Course','Appetizer','Dessert','Beverage','Snack') NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    image_url VARCHAR(500),
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- PASSENGER FOOD ORDERS
-- ============================================
CREATE TABLE IF NOT EXISTS passenger_food_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    passenger_id INT NOT NULL,
    food_id INT NOT NULL,
    quantity INT DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (passenger_id) REFERENCES passengers(id) ON DELETE CASCADE,
    FOREIGN KEY (food_id) REFERENCES food_menu(id) ON DELETE CASCADE,
    UNIQUE KEY unique_passenger_food (passenger_id, food_id)
);

-- ============================================
-- HOTELS
-- ============================================
CREATE TABLE IF NOT EXISTS hotels (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    rating DECIMAL(2,1) DEFAULT 4.0,
    price_per_night DECIMAL(10,2) NOT NULL,
    image_url VARCHAR(500),
    facilities JSON,
    distance_from_airport VARCHAR(50),
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- PASSENGER HOTEL BOOKINGS
-- ============================================
CREATE TABLE IF NOT EXISTS passenger_hotels (
    id INT AUTO_INCREMENT PRIMARY KEY,
    passenger_id INT NOT NULL,
    hotel_id INT NOT NULL,
    room_type VARCHAR(50) DEFAULT 'Standard',
    check_in_date DATE,
    check_out_date DATE,
    nights INT DEFAULT 1,
    price_per_night DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) GENERATED ALWAYS AS (nights * price_per_night) STORED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (passenger_id) REFERENCES passengers(id) ON DELETE CASCADE,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE,
    UNIQUE KEY unique_passenger_hotel (passenger_id, hotel_id)
);

-- ============================================
-- HOTEL FOOD MENU
-- ============================================
CREATE TABLE IF NOT EXISTS hotel_food_menu (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    category ENUM('Breakfast','Lunch','Dinner','Dessert','Snack') NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    image_url VARCHAR(500),
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- PASSENGER HOTEL FOOD ORDERS
-- ============================================
CREATE TABLE IF NOT EXISTS passenger_hotel_food_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    passenger_hotel_id INT NOT NULL,
    hotel_food_id INT NOT NULL,
    quantity INT DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (passenger_hotel_id) REFERENCES passenger_hotels(id) ON DELETE CASCADE,
    FOREIGN KEY (hotel_food_id) REFERENCES hotel_food_menu(id) ON DELETE CASCADE,
    UNIQUE KEY unique_hotel_food (passenger_hotel_id, hotel_food_id)
);

-- ============================================
-- PASSENGER BILLING
-- ============================================
CREATE TABLE IF NOT EXISTS passenger_billing (
    id INT AUTO_INCREMENT PRIMARY KEY,
    passenger_id INT NOT NULL UNIQUE,
    seat_price DECIMAL(10,2) DEFAULT 0,
    food_total DECIMAL(10,2) DEFAULT 0,
    hotel_total DECIMAL(10,2) DEFAULT 0,
    hotel_food_total DECIMAL(10,2) DEFAULT 0,
    subtotal DECIMAL(10,2) GENERATED ALWAYS AS (seat_price + food_total + hotel_total + hotel_food_total) STORED,
    tax_rate DECIMAL(5,4) DEFAULT 0.1120,
    tax_amount DECIMAL(10,2) GENERATED ALWAYS AS (subtotal * tax_rate) STORED,
    total_amount DECIMAL(10,2) GENERATED ALWAYS AS (subtotal + tax_amount) STORED,
    payment_status ENUM('Pending','Paid','Refunded') DEFAULT 'Pending',
    payment_method VARCHAR(50),
    paid_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (passenger_id) REFERENCES passengers(id) ON DELETE CASCADE
);

-- ============================================
-- BOOKING BILLING
-- ============================================
CREATE TABLE IF NOT EXISTS booking_billing (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL UNIQUE,
    total_seats_price DECIMAL(10,2) DEFAULT 0,
    total_food_price DECIMAL(10,2) DEFAULT 0,
    total_hotel_price DECIMAL(10,2) DEFAULT 0,
    total_hotel_food_price DECIMAL(10,2) DEFAULT 0,
    subtotal DECIMAL(10,2) DEFAULT 0,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    grand_total DECIMAL(10,2) DEFAULT 0,
    payment_status ENUM('Pending','Paid','Refunded','Partial') DEFAULT 'Pending',
    payment_method VARCHAR(50),
    paid_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- ============================================
-- STORED PROCEDURES (Compatible MySQL 8+, no DELIMITER)
-- ============================================

-- Update passenger billing totals
DROP PROCEDURE IF EXISTS sp_update_passenger_billing;
CREATE PROCEDURE sp_update_passenger_billing(IN p_passenger_id INT)
BEGIN
    DECLARE v_food_total DECIMAL(10,2) DEFAULT 0;
    DECLARE v_hotel_total DECIMAL(10,2) DEFAULT 0;
    DECLARE v_hotel_food_total DECIMAL(10,2) DEFAULT 0;
    DECLARE v_seat_price DECIMAL(10,2) DEFAULT 0;

    SELECT COALESCE(seat_price,0) INTO v_seat_price FROM passengers WHERE id = p_passenger_id;
    SELECT COALESCE(SUM(total_price),0) INTO v_food_total FROM passenger_food_orders WHERE passenger_id = p_passenger_id;
    SELECT COALESCE(SUM(total_price),0) INTO v_hotel_total FROM passenger_hotels WHERE passenger_id = p_passenger_id;
    SELECT COALESCE(SUM(phfo.total_price),0) INTO v_hotel_food_total
    FROM passenger_hotel_food_orders phfo
    JOIN passenger_hotels ph ON phfo.passenger_hotel_id = ph.id
    WHERE ph.passenger_id = p_passenger_id;

    INSERT INTO passenger_billing(passenger_id, seat_price, food_total, hotel_total, hotel_food_total)
    VALUES (p_passenger_id, v_seat_price, v_food_total, v_hotel_total, v_hotel_food_total)
    ON DUPLICATE KEY UPDATE
        seat_price = v_seat_price,
        food_total = v_food_total,
        hotel_total = v_hotel_total,
        hotel_food_total = v_hotel_food_total;
END;

-- Update booking billing totals
DROP PROCEDURE IF EXISTS sp_update_booking_billing;
CREATE PROCEDURE sp_update_booking_billing(IN p_booking_id INT)
BEGIN
    DECLARE v_seats_total DECIMAL(10,2) DEFAULT 0;
    DECLARE v_food_total DECIMAL(10,2) DEFAULT 0;
    DECLARE v_hotel_total DECIMAL(10,2) DEFAULT 0;
    DECLARE v_hotel_food_total DECIMAL(10,2) DEFAULT 0;
    DECLARE v_subtotal DECIMAL(10,2) DEFAULT 0;
    DECLARE v_tax DECIMAL(10,2) DEFAULT 0;

    SELECT COALESCE(SUM(seat_price),0), COALESCE(SUM(food_total),0), COALESCE(SUM(hotel_total),0), COALESCE(SUM(hotel_food_total),0)
    INTO v_seats_total, v_food_total, v_hotel_total, v_hotel_food_total
    FROM passenger_billing pb
    JOIN passengers p ON pb.passenger_id = p.id
    WHERE p.booking_id = p_booking_id;

    SET v_subtotal = v_seats_total + v_food_total + v_hotel_total + v_hotel_food_total;
    SET v_tax = v_subtotal * 0.1120;

    INSERT INTO booking_billing(booking_id, total_seats_price, total_food_price, total_hotel_price, total_hotel_food_price, subtotal, tax_amount, grand_total)
    VALUES (p_booking_id, v_seats_total, v_food_total, v_hotel_total, v_hotel_food_total, v_subtotal, v_tax, v_subtotal + v_tax)
    ON DUPLICATE KEY UPDATE
        total_seats_price = v_seats_total,
        total_food_price = v_food_total,
        total_hotel_price = v_hotel_total,
        total_hotel_food_price = v_hotel_food_total,
        subtotal = v_subtotal,
        tax_amount = v_tax,
        grand_total = v_subtotal + v_tax;
END;

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX idx_bookings_flight ON bookings(flight_id);
CREATE INDEX idx_bookings_reference ON bookings(booking_reference);
CREATE INDEX idx_passengers_booking ON passengers(booking_id);
CREATE INDEX idx_passengers_flight ON passengers(flight_id);
CREATE INDEX idx_food_orders_passenger ON passenger_food_orders(passenger_id);
CREATE INDEX idx_hotels_passenger ON passenger_hotels(passenger_id);

-- ============================================
-- VIEWS
-- ============================================
CREATE OR REPLACE VIEW v_booking_summary AS
SELECT 
    b.id AS booking_id,
    b.booking_reference,
    f.flight_number,
    f.departure_date,
    f.departure_time,
    CONCAT(a_dep.code,' → ',a_arr.code) AS route,
    b.passenger_count,
    b.status AS booking_status,
    COALESCE(bb.grand_total,0) AS total_amount,
    bb.payment_status,
    b.created_at
FROM bookings b
JOIN flights f ON b.flight_id = f.id
LEFT JOIN airports a_dep ON f.start_airport = a_dep.code
LEFT JOIN airports a_arr ON f.end_airport = a_arr.code
LEFT JOIN booking_billing bb ON b.id = bb.booking_id
ORDER BY b.created_at DESC;

CREATE OR REPLACE VIEW v_passenger_details AS
SELECT 
    p.id AS passenger_id,
    b.booking_reference,
    f.flight_number,
    CONCAT(p.first_name,' ',p.last_name) AS passenger_name,
    p.email,
    p.phone,
    p.seat_class,
    p.seat_number,
    p.seat_price,
    COALESCE(pb.food_total,0) AS food_total,
    COALESCE(pb.hotel_total,0) AS hotel_total,
    COALESCE(pb.hotel_food_total,0) AS hotel_food_total,
    COALESCE(pb.total_amount,0) AS passenger_total
FROM passengers p
JOIN bookings b ON p.booking_id = b.id
JOIN flights f ON p.flight_id = f.id
LEFT JOIN passenger_billing pb ON p.id = pb.passenger_id
ORDER BY b.booking_reference, p.id;

-- ============================================
-- ADD CONNECTING FLIGHT SEAT COLUMNS TO PASSENGERS
-- Run this to add seat selection for connecting/standby flights:
-- ============================================
ALTER TABLE passengers 
ADD COLUMN connecting_seat_number VARCHAR(10) DEFAULT NULL AFTER seat_price,
ADD COLUMN connecting_seat_class ENUM('Economy', 'Business', 'First') DEFAULT NULL AFTER connecting_seat_number,
ADD COLUMN connecting_seat_price DECIMAL(10,2) DEFAULT 0 AFTER connecting_seat_class;

SHOW TABLES;
