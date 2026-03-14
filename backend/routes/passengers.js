import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

// ADDED FEATURE: Get passengers filtered by flight_id
router.get('/', async (req, res) => {
  const { flight_id } = req.query;
  try {
    let query = 'SELECT * FROM passengers';
    let params = [];
    if (flight_id) {
      query += ' WHERE flight_id = ?';
      params.push(flight_id);
    }
    const [rows] = await pool.execute(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching passengers:', error.message);
    res.status(500).json({ error: 'Failed to fetch passengers' });
  }
});

export default router;
