const express = require('express');
const router = express.Router();
const {
  getTicketStatus,
  bookTicket,
  openTicket,
  getOpenTickets,
  getClosedTickets,
  getPassengerDetails,
  resetTickets
} = require('../controllers/ticketController');

// Static routes
router.route('/open').get(getOpenTickets);
router.route('/closed').get(getClosedTickets);
router.route('/reset').post(resetTickets);

// Parameterized routes (placed after static routes to prevent overlap)
router.route('/:seatNumber/status').get(getTicketStatus);
router.route('/:seatNumber/book').put(bookTicket);
router.route('/:seatNumber/open').put(openTicket);
router.route('/:seatNumber/passenger').get(getPassengerDetails);

module.exports = router;
