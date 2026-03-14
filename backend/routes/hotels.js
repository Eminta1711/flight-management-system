import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

// ADDED FEATURE: Get hotels filtered by flight_id
router.get('/', async (req, res) => {
  const { flight_id } = req.query;
  try {
    if (flight_id) {
      // Example: hotels assigned to airports for this flight
      const [rows] = await pool.execute(
        `SELECT h.* FROM hotels h
         JOIN flights f ON f.start_airport = h.airport_id OR f.end_airport = h.airport_id
         WHERE f.id = ?`,
        [flight_id]
      );
      return res.json(rows);
    }
    // Default: return all hotels
    const [rows] = await pool.execute('SELECT * FROM hotels');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching hotels:', error.message);
    res.status(500).json({ error: 'Failed to fetch hotels' });
  }
});

export default router;
