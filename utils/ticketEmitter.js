const EventEmitter = require('events');

class TicketEmitter extends EventEmitter {}
const ticketEmitter = new TicketEmitter();

ticketEmitter.on('ticketBooked', (ticket) => {
  console.log(`[EVENT] Ticket Booked: Seat ${ticket.seatNumber} successfully booked by ${ticket.passengerName} (${ticket.passengerEmail}).`);
});

ticketEmitter.on('ticketOpened', (seatNumber) => {
  console.log(`[EVENT] Ticket Cancelled: Seat ${seatNumber} is now open and available.`);
});

ticketEmitter.on('ticketsReset', () => {
  console.log(`[EVENT] System Reset: All tickets were reset to open by an Administrator.`);
});

module.exports = ticketEmitter;
