const Ticket = require('../models/ticketModel');

const seedSeats = async () => {
  try {
    // it helps to Check if tickets already exist to prevent duplication
    const count = await Ticket.countDocuments();
    
    if (count === 0) {
      const seats = [];
      for (let i = 1; i <= 40; i++) {
        seats.push({
          seatNumber: i,
          status: 'open'
        });
      }
      
      // Insert all 40 seats at once
      await Ticket.insertMany(seats);
      console.log('Successfully seeded 40 open seats into the database.');
    } else {
      console.log(`Database already contains ${count} seats. Seeding skipped.`);
    }
  } catch (error) {
    console.error(`Error seeding seats: ${error.message}`);
  }
};

module.exports = seedSeats;
