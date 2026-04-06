import express from 'express';
import cors from 'cors';
import { testConnection } from './db.js';

import airportsRouter from './routes/airports.js';
import flightsRouter from './routes/flights.js';
import airlinesRouter from './routes/airlines.js';
import bookingsRouter from './routes/bookings.js';
import airportHotelsRouter from './routes/airportHotels.js';
// ADDED FEATURE: Hotels API
import hotelsRouter from './routes/hotels.js';
import hotelFoodRouter from './routes/hotelFood.js';
import flightFoodRouter from './routes/flightFood.js';
// ADDED FEATURE: Food Orders API
import foodOrdersRouter from './routes/foodOrders.js';
// ADDED FEATURE: Passengers API
import passengersRouter from './routes/passengers.js';

const app = express();
// ADDED: Food summary endpoint (proxy to foodOrders summary route)
// Uploads
import uploadsRouter from './routes/uploads.js';
import path from 'path';
app.get('/api/food-summary', async (req, res) => {
  // Forward to foodOrders summary route
  req.url = '/summary' + req.url.replace('/api/food-summary', '');
  return foodOrdersRouter.handle(req, res);
});

// Serve uploaded static files from both possible upload locations
app.use('/uploads', express.static(path.join(process.cwd(), 'backend', 'uploads')));
app.use('/uploads', express.static(path.join(process.cwd(), 'backend', 'backend', 'uploads')));
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/airports', airportsRouter);
app.use('/api/flights', flightsRouter);
app.use('/api/airlines', airlinesRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/airport-hotels', airportHotelsRouter);
// ADDED FEATURE: Hotels API
app.use('/api/hotels', hotelsRouter);
app.use('/api/hotel-food', hotelFoodRouter);
app.use('/api/flight-food', flightFoodRouter);
// ADDED FEATURE: Food Orders API
// Uploads
app.use('/api/uploads', uploadsRouter);
app.use('/api/food-orders', foodOrdersRouter);
// ADDED FEATURE: Passengers API
app.use('/api/passengers', passengersRouter);

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await testConnection(); // Test DB connection when server starts
});
