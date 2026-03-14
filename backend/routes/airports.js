import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

// GET /api/airports?query=xxx
router.get('/', async (req, res) => {
  const { query } = req.query;
  
  if (!query || query.length < 1) {
    return res.json([]);
  }

  try {
    const searchTerm = `%${query}%`;
    const [rows] = await pool.execute(
      `SELECT id, code, name, city, country 
       FROM airports 
       WHERE code LIKE ? OR name LIKE ? OR city LIKE ? 
       LIMIT 10`,
      [searchTerm, searchTerm, searchTerm]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching airports:', error.message);
    res.status(500).json({ error: 'Failed to fetch airports' });
  }
});

export default router;
