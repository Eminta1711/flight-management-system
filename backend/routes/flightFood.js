import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

// GET /api/flight-food - Get all flight food items
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT * FROM flight_food
      ORDER BY category, name
    `);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching flight food:', error.message);
    res.status(500).json({ error: 'Failed to fetch flight food' });
  }
});

// GET /api/flight-food/flight/:flightId - Get food items assigned to specific flight
router.get('/flight/:flightId', async (req, res) => {
  const { flightId } = req.params;
  try {
    const [rows] = await pool.execute(`
      SELECT ff.*, ffa.price_override, ffa.is_available as assignment_available
      FROM flight_food ff
      JOIN flight_food_assignments ffa ON ff.id = ffa.food_id
      WHERE ffa.flight_id = ? AND ffa.is_available = TRUE
      ORDER BY ff.category, ff.name
    `, [flightId]);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching flight food:', error.message);
    res.status(500).json({ error: 'Failed to fetch flight food' });
  }
});

// GET /api/flight-food/assignments/:flightId - Get food assignments for a flight (admin)
router.get('/assignments/:flightId', async (req, res) => {
  const { flightId } = req.params;
  try {
    const [rows] = await pool.execute(`
      SELECT ffa.id as assignment_id, ffa.flight_id, ffa.food_id, ffa.price_override, ffa.is_available,
             ff.name, ff.description, ff.category, ff.price, ff.image_url, ff.is_vegetarian
      FROM flight_food_assignments ffa
      JOIN flight_food ff ON ffa.food_id = ff.id
      WHERE ffa.flight_id = ?
      ORDER BY ff.category, ff.name
    `, [flightId]);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching flight food assignments:', error.message);
    res.status(500).json({ error: 'Failed to fetch flight food assignments' });
  }
});

// POST /api/flight-food - Create new food item
router.post('/', async (req, res) => {
  const { name, description, category, price, image_url, is_vegetarian } = req.body;
  
  if (!name || !category || !price) {
    return res.status(400).json({ error: 'Name, category, and price are required' });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO flight_food (flight_id, name, description, category, price, image_url, is_vegetarian) 
       VALUES (1, ?, ?, ?, ?, ?, ?)`,
      [name, description || null, category, price, image_url || null, is_vegetarian || false]
    );
    res.status(201).json({ id: result.insertId, message: 'Food item created successfully' });
  } catch (error) {
    console.error('Error creating food item:', error.message);
    res.status(500).json({ error: 'Failed to create food item' });
  }
});

// POST /api/flight-food/assign - Assign food item to flight
router.post('/assign', async (req, res) => {
  const { flight_id, food_id, price_override } = req.body;
  
  if (!flight_id || !food_id) {
    return res.status(400).json({ error: 'Flight ID and Food ID are required' });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO flight_food_assignments (flight_id, food_id, price_override) 
       VALUES (?, ?, ?)`,
      [flight_id, food_id, price_override || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Food assigned to flight successfully' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Food item already assigned to this flight' });
    }
    console.error('Error assigning food to flight:', error.message);
    res.status(500).json({ error: 'Failed to assign food to flight' });
  }
});

// POST /api/flight-food/assign-multiple - Assign multiple food items to a flight
router.post('/assign-multiple', async (req, res) => {
  const { flight_id, food_ids } = req.body;
  
  if (!flight_id || !food_ids || !Array.isArray(food_ids) || food_ids.length === 0) {
    return res.status(400).json({ error: 'Flight ID and food_ids array are required' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    
    let assigned = 0;
    let skipped = 0;
    
    for (const food_id of food_ids) {
      try {
        await connection.execute(
          `INSERT INTO flight_food_assignments (flight_id, food_id) VALUES (?, ?)`,
          [flight_id, food_id]
        );
        assigned++;
      } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          skipped++;
        } else {
          throw err;
        }
      }
    }
    
    await connection.commit();
    res.status(201).json({ 
      message: `Assigned ${assigned} food items, ${skipped} already assigned`,
      assigned,
      skipped
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error assigning food items:', error.message);
    res.status(500).json({ error: 'Failed to assign food items' });
  } finally {
    connection.release();
  }
});

// DELETE /api/flight-food/unassign - Remove food assignment from flight
router.delete('/unassign', async (req, res) => {
  const { flight_id, food_id } = req.body;
  
  if (!flight_id || !food_id) {
    return res.status(400).json({ error: 'Flight ID and Food ID are required' });
  }

  try {
    const [result] = await pool.execute(
      `DELETE FROM flight_food_assignments WHERE flight_id = ? AND food_id = ?`,
      [flight_id, food_id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Assignment not found' });
    }
    
    res.json({ message: 'Food unassigned from flight successfully' });
  } catch (error) {
    console.error('Error unassigning food:', error.message);
    res.status(500).json({ error: 'Failed to unassign food from flight' });
  }
});

// PUT /api/flight-food/:id - Update food item
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, description, category, price, image_url, is_vegetarian, is_available } = req.body;

  try {
    const [result] = await pool.execute(
      `UPDATE flight_food 
       SET name = ?, description = ?, category = ?, price = ?, 
           image_url = ?, is_vegetarian = ?, is_available = ?
       WHERE id = ?`,
      [name, description || null, category, price, image_url || null, 
       is_vegetarian || false, is_available !== false, id]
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

// DELETE /api/flight-food/:id - Delete food item
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.execute(
      `DELETE FROM flight_food WHERE id = ?`,
      [id]
    );
    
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
