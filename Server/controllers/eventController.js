const Event = require('../models/Event');
const Seat = require('../models/Seat');
const mongoose = require('mongoose');

exports.getEvents = async (req, res) => {
  try {
    const events = await Event.find().lean();
    
    const eventsWithSeats = await Promise.all(events.map(async (event) => {
      const availableSeatsCount = await Seat.countDocuments({
        eventId: event._id,
        status: 'available'
      });
      return {
        ...event,
        availableSeats: availableSeatsCount
      };
    }));

    res.json(eventsWithSeats);
  } catch (error) {
    console.error('[getEvents Error]:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid event ID format' });
    }

    const event = await Event.findById(id).lean();
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const seats = await Seat.find({ eventId: id }).sort({ seatNumber: 1 }).lean();

    res.json({
      event,
      seats
    });
  } catch (error) {
    console.error('[getEventById Error]:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
