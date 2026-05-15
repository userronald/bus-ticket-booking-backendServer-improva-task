const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema(
  {
    seatNumber: {
      type: Number,
      required: [true, 'Seat number is required'],
      unique: true,
      min: [1, 'Seat number must be at least 1'],
      max: [40, 'Seat number cannot be more than 40'],
    },
    status: {
      type: String,
      required: true,
      enum: ['open', 'closed'],
      default: 'open',
    },
    passengerName: {
      type: String,
      default: null,
    },
    passengerEmail: {
      type: String,
      default: null,
    },
    passengerPhone: {
      type: String,
      default: null,
    },
    bookingTime: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Ticket = mongoose.model('Ticket', ticketSchema);

module.exports = Ticket;
