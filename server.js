const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const seedSeats = require('./utils/seedSeats');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// this function connects to MongoDB and seed initial data
connectDB().then(() => {
  seedSeats();
});

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // To parse JSON data
app.use(express.urlencoded({ extended: false }));

// Basic route
app.get('/', (req, res) => {
  res.send('Bus Booking API is running...');
});

// Routes
app.use('/api/tickets', require('./routes/ticketRoutes'));

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
