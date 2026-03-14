import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

// Get all airport-hotel mappings
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT ah.id, ah.airport_id, ah.hotel_id,
             a.code as airport_code, a.name as airport_name, a.city,
             h.name as hotel_name, h.rating, h.price_per_night, h.image_url, h.facilities
      FROM airport_hotels ah
      JOIN airports a ON ah.airport_id = a.id
      JOIN hotels h ON ah.hotel_id = h.id
      ORDER BY a.code, h.name
    `);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching airport hotels:', error.message);
    res.status(500).json({ error: 'Failed to fetch airport hotels' });
  }
});

// Get hotels for a specific airport
router.get('/airport/:airportId', async (req, res) => {
  const { airportId } = req.params;
  try {
    const [rows] = await pool.execute(`
      SELECT h.id, h.name, h.rating, h.price_per_night, h.image_url, h.facilities
      FROM hotels h
      JOIN airport_hotels ah ON h.id = ah.hotel_id
      WHERE ah.airport_id = ?
      ORDER BY h.rating DESC
    `, [airportId]);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching hotels for airport:', error.message);
    res.status(500).json({ error: 'Failed to fetch hotels for airport' });
  }
});

// Get all hotels (for admin dropdown)
router.get('/hotels', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT id, name, rating, price_per_night, image_url, facilities
      FROM hotels
      ORDER BY name
    `);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching hotels:', error.message);
    res.status(500).json({ error: 'Failed to fetch hotels' });
  }
});

// Create new hotel and optionally assign to airport
router.post('/', async (req, res) => {
  const { name, rating, price_per_night, image_url, facilities, airport_id } = req.body;
  if (!name || !rating || !price_per_night) {
    return res.status(400).json({ error: 'Name, rating, and price are required' });
  }
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [hotelResult] = await connection.execute(
      `INSERT INTO hotels (name, rating, price_per_night, image_url, facilities) VALUES (?, ?, ?, ?, ?)`,
      [name, rating, price_per_night, image_url || null, facilities || null]
    );
    const hotelId = hotelResult.insertId;
    if (airport_id) {
      await connection.execute(
        `INSERT INTO airport_hotels (airport_id, hotel_id) VALUES (?, ?)`,
        [airport_id, hotelId]
      );
    }
    await connection.commit();
    res.status(201).json({ id: hotelId, message: 'Hotel created successfully' });
  } catch (error) {
    await connection.rollback();
    console.error('Error creating hotel:', error.message);
    res.status(500).json({ error: 'Failed to create hotel' });
  } finally {
    connection.release();
  }
});

// Assign existing hotel to airport
router.post('/assign', async (req, res) => {
  const { airport_id, hotel_id } = req.body;
  if (!airport_id || !hotel_id) {
    return res.status(400).json({ error: 'Airport ID and Hotel ID are required' });
  }
  try {
    await pool.execute(
      `INSERT INTO airport_hotels (airport_id, hotel_id) VALUES (?, ?)`,
      [airport_id, hotel_id]
    );
    res.status(201).json({ message: 'Hotel assigned to airport successfully' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Hotel already assigned to this airport' });
    }
    console.error('Error assigning hotel:', error.message);
    res.status(500).json({ error: 'Failed to assign hotel to airport' });
  }
});

// Update hotel details
router.put('/hotel/:id', async (req, res) => {
  const { id } = req.params;
  const { name, rating, price_per_night, image_url, facilities } = req.body;
  try {
    const [result] = await pool.execute(
      `UPDATE hotels SET name = ?, rating = ?, price_per_night = ?, image_url = ?, facilities = ? WHERE id = ?`,
      [name, rating, price_per_night, image_url || null, facilities || null, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Hotel not found' });
    }
    res.json({ message: 'Hotel updated successfully' });
  } catch (error) {
    console.error('Error updating hotel:', error.message);
    res.status(500).json({ error: 'Failed to update hotel' });
  }
});

// Delete hotel (cascades to mappings)
router.delete('/hotel/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.execute(`DELETE FROM hotels WHERE id = ?`, [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Hotel not found' });
    }
    res.json({ message: 'Hotel deleted successfully' });
  } catch (error) {
    console.error('Error deleting hotel:', error.message);
    res.status(500).json({ error: 'Failed to delete hotel' });
  }
});

// Remove hotel from airport
router.delete('/unassign', async (req, res) => {
  const { airport_id, hotel_id } = req.body;
  if (!airport_id || !hotel_id) {
    return res.status(400).json({ error: 'Airport ID and Hotel ID are required' });
  }
  try {
    const [result] = await pool.execute(
      `DELETE FROM airport_hotels WHERE airport_id = ? AND hotel_id = ?`,
      [airport_id, hotel_id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Mapping not found' });
    }
    res.json({ message: 'Hotel unassigned from airport successfully' });
  } catch (error) {
    console.error('Error unassigning hotel:', error.message);
    res.status(500).json({ error: 'Failed to unassign hotel' });
  }
});

export default router;
