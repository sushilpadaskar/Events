require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cleanExpiredReservations = require('./utils/cleanup');

const app = express();
const PORT = process.env.PORT || 5050;

app.use(cors());
app.use(express.json());

setInterval(cleanExpiredReservations, 10000);

app.use(async (req, res, next) => {
  await cleanExpiredReservations();
  next();
});
const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const reserveRoutes = require('./routes/reserve');
const bookingRoutes = require('./routes/bookings');

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/reserve', reserveRoutes);
app.use('/api/bookings', bookingRoutes);
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/event-booking';
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB successfully.');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err);
    process.exit(1);
  });
