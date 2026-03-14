import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

// Get all hotel food items
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT hf.*, h.name as hotel_name
      FROM hotel_food hf
      JOIN hotels h ON hf.hotel_id = h.id
      ORDER BY h.name, hf.category, hf.name
    `);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching hotel food:', error.message);
    res.status(500).json({ error: 'Failed to fetch hotel food' });
  }
});

// Get food items for specific hotel
router.get('/hotel/:hotelId', async (req, res) => {
  const { hotelId } = req.params;
  try {
    const [rows] = await pool.execute(`
      SELECT * FROM hotel_food WHERE hotel_id = ? AND is_available = TRUE ORDER BY category, name
    `, [hotelId]);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching hotel food:', error.message);
    res.status(500).json({ error: 'Failed to fetch hotel food' });
  }
});

// Create new hotel food item
router.post('/', async (req, res) => {
  const { hotel_id, name, description, category, price, image_url, is_vegetarian } = req.body;
  if (!hotel_id || !name || !category || !price) {
    return res.status(400).json({ error: 'Hotel ID, name, category, and price are required' });
  }
  try {
    const [result] = await pool.execute(
      `INSERT INTO hotel_food (hotel_id, name, description, category, price, image_url, is_vegetarian) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [hotel_id, name, description || null, category, price, image_url || null, is_vegetarian || false]
    );
    res.status(201).json({ id: result.insertId, message: 'Food item created successfully' });
  } catch (error) {
    console.error('Error creating food item:', error.message);
    res.status(500).json({ error: 'Failed to create food item' });
  }
});

// Update hotel food item
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { hotel_id, name, description, category, price, image_url, is_vegetarian, is_available } = req.body;
  try {
    const [result] = await pool.execute(
      `UPDATE hotel_food SET hotel_id = ?, name = ?, description = ?, category = ?, price = ?, image_url = ?, is_vegetarian = ?, is_available = ? WHERE id = ?`,
      [hotel_id, name, description || null, category, price, image_url || null, is_vegetarian || false, is_available !== false, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Food item not found' });
    }
    res.json({ message: 'Food item updated successfully' });
  } catch (error) {
    console.error('Error updating food item:', error.message);
    res.status(500).json({ error: 'Failed to update food item' });
  }
});

// Delete hotel food item
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.execute(`DELETE FROM hotel_food WHERE id = ?`, [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Food item not found' });
    }
    res.json({ message: 'Food item deleted successfully' });
  } catch (error) {
    console.error('Error deleting food item:', error.message);
    res.status(500).json({ error: 'Failed to delete food item' });
  }
});

export default router;
