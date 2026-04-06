import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

// Add Flight
router.post('/', async (req, res) => {
  const {
    flight_number,
    airline_id,
    start_airport,
    end_airport,
    departure_date,
    departure_time,
    arrival_date,
    arrival_time,
    economy_seats,
    business_seats,
    first_class_seats,
    economy_price,
    business_price,
    first_class_price,
    status,
    standby_hotels,
    standby_airport,
    standby_arrival_date,
    standby_arrival_time,
    standby_departure_date,
    standby_departure_time,
    connecting_flight_number,
    connecting_airline_id
  } = req.body;

  try {
    const [result] = await pool.execute(
      `INSERT INTO flights 
      (flight_number, airline_id, start_airport, end_airport, departure_date, departure_time, arrival_date, arrival_time, economy_seats, business_seats, first_class_seats, economy_price, business_price, first_class_price, status, standby_hotels, standby_airport, standby_arrival_date, standby_arrival_time, standby_departure_date, standby_departure_time, connecting_flight_number, connecting_airline_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [flight_number, airline_id, start_airport, end_airport, departure_date, departure_time, arrival_date, arrival_time, economy_seats, business_seats, first_class_seats, economy_price, business_price, first_class_price, status, standby_hotels ? 1 : 0, standby_airport || null, standby_arrival_date || null, standby_arrival_time || null, standby_departure_date || null, standby_departure_time || null, connecting_flight_number || null, connecting_airline_id || null]
    );
    res.json({ success: true, flight_id: result.insertId });
  } catch (err) {
    console.error('Error adding flight:', err.message);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

// Get All Flights
router.get('/', async (req, res) => {
  try {
    const [flights] = await pool.execute(
      `SELECT f.*, a.name AS airline_name, a.aircraft_type 
       FROM flights f 
       JOIN airlines a ON f.airline_id = a.id
       ORDER BY f.departure_date, f.departure_time`
    );
    res.json(flights);
  } catch (err) {
    console.error('Error fetching flights:', err.message);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

// Get Single Flight
router.get('/:id', async (req, res) => {
  try {
    const [flights] = await pool.execute(
      `SELECT f.*, a.name AS airline_name, a.aircraft_type 
       FROM flights f 
       JOIN airlines a ON f.airline_id = a.id
       WHERE f.id = ?`,
      [req.params.id]
    );
    if (flights.length === 0) {
      return res.status(404).json({ success: false, message: 'Flight not found' });
    }
    res.json(flights[0]);
  } catch (err) {
    console.error('Error fetching flight:', err.message);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

// Update Flight
router.put('/:id', async (req, res) => {
  const {
    flight_number,
    airline_id,
    start_airport,
    end_airport,
    departure_date,
    departure_time,
    arrival_date,
    arrival_time,
    economy_seats,
    business_seats,
    first_class_seats,
    economy_price,
    business_price,
    first_class_price,
    status,
    standby_hotels,
    standby_airport,
    standby_arrival_date,
    standby_arrival_time,
    standby_departure_date,
    standby_departure_time,
    connecting_flight_number,
    connecting_airline_id
  } = req.body;

  try {
    await pool.execute(
      `UPDATE flights SET 
        flight_number = ?, airline_id = ?, start_airport = ?, end_airport = ?,
        departure_date = ?, departure_time = ?, arrival_date = ?, arrival_time = ?,
        economy_seats = ?, business_seats = ?, first_class_seats = ?,
        economy_price = ?, business_price = ?, first_class_price = ?, status = ?,
        standby_hotels = ?, standby_airport = ?,
        standby_arrival_date = ?, standby_arrival_time = ?,
        standby_departure_date = ?, standby_departure_time = ?,
        connecting_flight_number = ?, connecting_airline_id = ?
       WHERE id = ?`,
      [flight_number, airline_id, start_airport, end_airport, departure_date, departure_time, arrival_date, arrival_time, economy_seats, business_seats, first_class_seats, economy_price, business_price, first_class_price, status, standby_hotels ? 1 : 0, standby_airport || null, standby_arrival_date || null, standby_arrival_time || null, standby_departure_date || null, standby_departure_time || null, connecting_flight_number || null, connecting_airline_id || null, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error('Error updating flight:', err.message);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

// Delete Flight
router.delete('/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM flights WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error('Error deleting flight:', err.message);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

// Get food summary (distinct food items and total quantity) for a flight
router.get('/:id/food-summary', async (req, res) => {
  const flightId = req.params.id;
  try {
    console.log('[flights] food-summary requested for flight:', flightId);
    const [rows] = await pool.execute(
      `SELECT fm.id AS food_id, fm.name AS food_name, COALESCE(SUM(pfo.quantity),0) AS total_quantity
       FROM passenger_food_orders pfo
       JOIN passengers p ON pfo.passenger_id = p.id
       JOIN food_menu fm ON pfo.food_id = fm.id
       WHERE p.flight_id = ?
       GROUP BY fm.id, fm.name
       ORDER BY total_quantity DESC, fm.name`
      , [flightId]
    );
    console.log('[flights] food-summary rows:', rows.length);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching flight food summary:', err.message);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

// Get hotel summary (distinct hotels and passenger counts) for a flight
router.get('/:id/hotel-summary', async (req, res) => {
  const flightId = req.params.id;
  try {
    console.log('[flights] hotel-summary requested for flight:', flightId);
    const [rows] = await pool.execute(
      `SELECT h.id AS hotel_id, h.name AS hotel_name, COUNT(DISTINCT ph.passenger_id) AS passenger_count
       FROM passenger_hotels ph
       JOIN passengers p ON ph.passenger_id = p.id
       JOIN hotels h ON ph.hotel_id = h.id
       WHERE p.flight_id = ?
       GROUP BY h.id, h.name
       ORDER BY passenger_count DESC, h.name`
      , [flightId]
    );
    console.log('[flights] hotel-summary rows:', rows.length);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching flight hotel summary:', err.message);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

export default router;
