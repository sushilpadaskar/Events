require('dotenv').config();
const mongoose = require('mongoose');
const Event = require('./models/Event');
const Seat = require('./models/Seat');
const Reservation = require('./models/Reservation');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/event-booking';

const eventsData = [
  {
    name: 'Rock Concert 2026',
    date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    venue: 'Madison Square Garden, New York',
    totalSeats: 60
  },
  {
    name: 'Tech Summit Keynote - AI Revolution',
    date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    venue: 'Moscone Center, San Francisco',
    totalSeats: 48
  },
  {
    name: 'Stand-up Comedy Show: Laugh Out Loud',
    date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    venue: 'The Comedy Store, Los Angeles',
    totalSeats: 36
  },
  {
    name: 'Broadway Musical - The Phantom of the Opera',
    date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    venue: 'Majestic Theatre, Broadway',
    totalSeats: 40
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Event.deleteMany({});
    await Seat.deleteMany({});
    await Reservation.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing Events, Seats, Reservations, and Users.');

    const createdEvents = await Event.insertMany(eventsData);
    console.log(`Successfully seeded ${createdEvents.length} events.`);

    const seatsToInsert = [];
    for (const event of createdEvents) {
      for (let i = 1; i <= event.totalSeats; i++) {
        seatsToInsert.push({
          eventId: event._id,
          seatNumber: i,
          status: 'available',
          lockedBy: null,
          lockExpiresAt: null
        });
      }
    }

    const createdSeats = await Seat.insertMany(seatsToInsert);
    console.log(`Successfully seeded ${createdSeats.length} seats across all events.`);

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
