import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

// Get All Airlines
router.get('/', async (req, res) => {
  try {
    const [airlines] = await pool.execute('SELECT * FROM airlines ORDER BY name, aircraft_type');
    res.json(airlines);
  } catch (err) {
    console.error('Error fetching airlines:', err.message);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

// Add Airline
router.post('/', async (req, res) => {
  const { name, aircraft_type } = req.body;
  try {
    const [result] = await pool.execute(
      'INSERT INTO airlines (name, aircraft_type) VALUES (?, ?)',
      [name, aircraft_type]
    );
    res.json({ success: true, airline_id: result.insertId });
  } catch (err) {
    console.error('Error adding airline:', err.message);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

export default router;
