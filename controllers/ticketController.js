const Ticket = require('../models/ticketModel');
const ticketEmitter = require('../utils/ticketEmitter');

// Validation helper for seat number
const validateSeatNumber = (seatNumber) => {
  const num = parseInt(seatNumber);
  if (isNaN(num) || num < 1 || num > 40) {
    return false;
  }
  return num;
};

// @desc    View status of one ticket by seat number
// @route   GET /api/tickets/:seatNumber/status
// @access  Public
const getTicketStatus = async (req, res, next) => {
  try {
    const seatNumber = validateSeatNumber(req.params.seatNumber);
    if (!seatNumber) {
      res.status(400);
      throw new Error('Invalid input: Seat number must be a number between 1 and 40');
    }

    const ticket = await Ticket.findOne({ seatNumber });
    if (!ticket) {
      res.status(404);
      throw new Error('Seat number does not exist in the database');
    }

    res.json({
      seatNumber: ticket.seatNumber,
      status: ticket.status
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update ticket status: open to closed, save passenger details
// @route   PUT /api/tickets/:seatNumber/book
// @access  Public
const bookTicket = async (req, res, next) => {
  try {
    const seatNumber = validateSeatNumber(req.params.seatNumber);
    if (!seatNumber) {
      res.status(400);
      throw new Error('Invalid input: Seat number must be a number between 1 and 40');
    }

    const { passengerName, passengerEmail, passengerPhone } = req.body;

    // Edge Case: Missing passenger details
    if (!passengerName || !passengerEmail || !passengerPhone) {
      res.status(400);
      throw new Error('Missing passenger details: Name, email, and phone are required');
    }

    // Edge Case: Invalid input (email format validation)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(passengerEmail)) {
      res.status(400);
      throw new Error('Invalid input: Please provide a valid email address');
    }

    const ticket = await Ticket.findOne({ seatNumber });
    
    // Edge Case: Seat number does not exist
    if (!ticket) {
      res.status(404);
      throw new Error('Seat number does not exist in the database');
    }

    // Edge Case: Trying to book an already closed seat
    if (ticket.status === 'closed') {
      res.status(400);
      throw new Error('Seat already booked: Cannot book an already closed seat');
    }

    // Update ticket
    ticket.status = 'closed';
    ticket.passengerName = passengerName;
    ticket.passengerEmail = passengerEmail;
    ticket.passengerPhone = passengerPhone;
    ticket.bookingTime = new Date();

    const updatedTicket = await ticket.save();

    // Event-Driven Logic: Emit event so other services can react
    ticketEmitter.emit('ticketBooked', updatedTicket);

    res.json(updatedTicket);
  } catch (error) {
    next(error);
  }
};

// @desc    Open a ticket (cancel booking)
// @route   PUT /api/tickets/:seatNumber/open
// @access  Public
const openTicket = async (req, res, next) => {
  try {
    const seatNumber = validateSeatNumber(req.params.seatNumber);
    if (!seatNumber) {
      res.status(400);
      throw new Error('Invalid input: Seat number must be a number between 1 and 40');
    }

    const ticket = await Ticket.findOne({ seatNumber });
    if (!ticket) {
      res.status(404);
      throw new Error('Seat number does not exist in the database');
    }

    // Edge Case: Trying to open an already open seat
    if (ticket.status === 'open') {
      res.status(400);
      throw new Error('Seat is already open: Cannot open an already open seat');
    }

    // Update ticket to open and clear passenger details
    ticket.status = 'open';
    ticket.passengerName = null;
    ticket.passengerEmail = null;
    ticket.passengerPhone = null;
    ticket.bookingTime = null;

    const updatedTicket = await ticket.save();

    // Event-Driven Logic: Emit event
    ticketEmitter.emit('ticketOpened', seatNumber);

    res.json(updatedTicket);
  } catch (error) {
    next(error);
  }
};

// @desc    View all open tickets
// @route   GET /api/tickets/open
// @access  Public
const getOpenTickets = async (req, res, next) => {
  try {
    const tickets = await Ticket.find({ status: 'open' });
    res.json(tickets);
  } catch (error) {
    next(error);
  }
};

// @desc    View all closed tickets
// @route   GET /api/tickets/closed
// @access  Public
const getClosedTickets = async (req, res, next) => {
  try {
    const tickets = await Ticket.find({ status: 'closed' });
    res.json(tickets);
  } catch (error) {
    next(error);
  }
};

// @desc    View passenger details of a booked ticket
// @route   GET /api/tickets/:seatNumber/passenger
// @access  Public
const getPassengerDetails = async (req, res, next) => {
  try {
    const seatNumber = validateSeatNumber(req.params.seatNumber);
    if (!seatNumber) {
      res.status(400);
      throw new Error('Invalid input: Seat number must be a number between 1 and 40');
    }

    const ticket = await Ticket.findOne({ seatNumber });
    
    // Edge Case: Seat number does not exist
    if (!ticket) {
      res.status(404);
      throw new Error('Seat number does not exist in the database');
    }

    if (ticket.status === 'open') {
      res.status(400);
      throw new Error('Seat is not booked yet. No passenger details available.');
    }

    res.json({
      seatNumber: ticket.seatNumber,
      passengerName: ticket.passengerName,
      passengerEmail: ticket.passengerEmail,
      passengerPhone: ticket.passengerPhone,
      bookingTime: ticket.bookingTime
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin reset API: reset all tickets, remove passenger data, mark all seats open
// @route   POST /api/tickets/reset
// @access  Private (Admin key required)
const resetTickets = async (req, res, next) => {
  try {
    // Check headers or body for admin key
    const adminKey = req.headers['x-admin-key'] || req.body.adminKey;
    
    // Edge Case: Reset requested with wrong admin key
    if (!adminKey || adminKey !== process.env.ADMIN_KEY) {
      res.status(401);
      throw new Error('Unauthorized: Reset requested with wrong admin key');
    }

    await Ticket.updateMany(
      {},
      {
        $set: {
          status: 'open',
          passengerName: null,
          passengerEmail: null,
          passengerPhone: null,
          bookingTime: null
        }
      }
    );

    // Event-Driven Logic
    ticketEmitter.emit('ticketsReset');

    res.json({ message: 'All tickets have been successfully reset.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTicketStatus,
  bookTicket,
  openTicket,
  getOpenTickets,
  getClosedTickets,
  getPassengerDetails,
  resetTickets
};
