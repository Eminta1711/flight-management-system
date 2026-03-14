import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

// ADDED FEATURE: Get food orders filtered by flight_id
router.get('/', async (req, res) => {
  const { flight_id } = req.query;
  try {
    let query = 'SELECT * FROM food_orders';
    let params = [];
    if (flight_id) {
      query += ' WHERE flight_id = ?';
      params.push(flight_id);
    }
    const [rows] = await pool.execute(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching food orders:', error.message);
    res.status(500).json({ error: 'Failed to fetch food orders' });
  }
});

// ADDED FEATURE: Food demand summary for a flight
router.get('/summary', async (req, res) => {
  const { flight_id } = req.query;
  if (!flight_id) return res.status(400).json({ error: 'flight_id required' });
  try {
    const [rows] = await pool.execute(
      `SELECT food_name, COUNT(*) AS total_ordered FROM food_orders WHERE flight_id = ? GROUP BY food_name`,
      [flight_id]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching food summary:', error.message);
    res.status(500).json({ error: 'Failed to fetch food summary' });
  }
});

// ADDED FEATURE: Assign food to passenger by staff
router.post('/assign', async (req, res) => {
  const { flight_id, passenger_id, food_id, food_name, quantity } = req.body;
  if (!flight_id || !passenger_id || !food_id || !food_name) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    // Prevent duplicate assignment
    const [existing] = await pool.execute(
      `SELECT id FROM food_orders WHERE flight_id = ? AND passenger_id = ? AND food_id = ?`,
      [flight_id, passenger_id, food_id]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Food already assigned to passenger' });
    }
    await pool.execute(
      `INSERT INTO food_orders (flight_id, passenger_id, food_id, food_name, quantity, unit_price, total_price, assigned_by) VALUES (?, ?, ?, ?, ?, 0, 0, 'flight_staff')`,
      [flight_id, passenger_id, food_id, food_name, quantity || 1]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Error assigning food:', error.message);
    res.status(500).json({ error: 'Failed to assign food' });
  }
});

export default router;
