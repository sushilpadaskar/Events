const Seat = require('../models/Seat');
const Event = require('../models/Event');
const Reservation = require('../models/Reservation');
const mongoose = require('mongoose');

exports.reserveSeats = async (req, res) => {
  try {
    const { eventId, seatNumbers } = req.body;
    const userId = req.user.id;

    if (!eventId || !mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ error: 'Invalid or missing event ID' });
    }
    if (!Array.isArray(seatNumbers) || seatNumbers.length === 0) {
      return res.status(400).json({ error: 'Seat numbers must be a non-empty array' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const lockToken = new mongoose.Types.ObjectId().toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const lockResult = await Seat.updateMany(
      {
        eventId,
        seatNumber: { $in: seatNumbers },
        status: 'available'
      },
      {
        $set: {
          status: 'reserved',
          lockedBy: lockToken,
          lockExpiresAt: expiresAt
        }
      }
    );

    if (lockResult.modifiedCount === seatNumbers.length) {
      const reservation = new Reservation({
        userId,
        eventId,
        seatNumbers,
        expiresAt,
        lockToken
      });
      await reservation.save();

      return res.status(201).json({
        message: 'Seats reserved successfully for 10 minutes.',
        reservationId: reservation._id,
        expiresAt,
        seatNumbers
      });
    }

    await Seat.updateMany(
      {
        eventId,
        seatNumber: { $in: seatNumbers },
        status: 'reserved',
        lockedBy: lockToken
      },
      {
        $set: { status: 'available' },
        $unset: { lockedBy: "", lockExpiresAt: "" }
      }
    );

    return res.status(400).json({
      error: 'One or more of the selected seats are no longer available. Please select other seats.'
    });

  } catch (error) {
    console.error('[reserveSeats Error]:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
