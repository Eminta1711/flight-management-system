import express from 'express';
const router = express.Router();

// Placeholder route
router.get('/', (req, res) => {
  res.json({ message: 'Flight Passengers endpoint placeholder.' });
});

export default router;
