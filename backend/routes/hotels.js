import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

// Get hotels, optionally filtered by flight_id
router.get('/', async (req, res) => {
  const { flight_id } = req.query;
  try {
    if (flight_id) {
      // Return hotels that have been booked by passengers on this flight
      const [rows] = await pool.execute(
        `SELECT DISTINCT h.*
         FROM hotels h
         JOIN passenger_hotels ph ON ph.hotel_id = h.id
         JOIN passengers p ON ph.passenger_id = p.id
         WHERE p.flight_id = ?
         ORDER BY h.name`,
        [flight_id]
      );
      return res.json(rows);
    }
    // Default: return all hotels
    const [rows] = await pool.execute('SELECT * FROM hotels ORDER BY name');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching hotels:', error.message);
    res.status(500).json({ error: 'Failed to fetch hotels' });
  }
});

export default router;
