const Seat = require('../models/Seat');
const Reservation = require('../models/Reservation');
const mongoose = require('mongoose');

exports.confirmBooking = async (req, res) => {
  try {
    const { reservationId } = req.body;
    const userId = req.user.id;

    if (!reservationId || !mongoose.Types.ObjectId.isValid(reservationId)) {
      return res.status(400).json({ error: 'Invalid or missing reservation ID' });
    }

    const reservation = await Reservation.findById(reservationId);
    if (!reservation) {
      return res.status(400).json({ error: 'Reservation has expired or does not exist.' });
    }

    if (reservation.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Unauthorized booking confirmation. This reservation does not belong to you.' });
    }

    if (new Date() > reservation.expiresAt) {
      await Seat.updateMany(
        {
          eventId: reservation.eventId,
          seatNumber: { $in: reservation.seatNumbers },
          status: 'reserved',
          lockedBy: reservation.lockToken
        },
        {
          $set: { status: 'available' },
          $unset: { lockedBy: "", lockExpiresAt: "" }
        }
      );
      await reservation.deleteOne();
      return res.status(400).json({ error: 'Reservation has expired. Please reserve the seats again.' });
    }

    const bookingResult = await Seat.updateMany(
      {
        eventId: reservation.eventId,
        seatNumber: { $in: reservation.seatNumbers },
        status: 'reserved',
        lockedBy: reservation.lockToken
      },
      {
        $set: { status: 'booked' },
        $unset: { lockedBy: "", lockExpiresAt: "" }
      }
    );

    if (bookingResult.modifiedCount === reservation.seatNumbers.length) {
      await reservation.deleteOne();
      
      return res.status(200).json({
        message: 'Booking confirmed successfully!',
        eventId: reservation.eventId,
        seatNumbers: reservation.seatNumbers,
        userId: reservation.userId
      });
    }

    res.status(500).json({ error: 'Failed to confirm booking due to seat status inconsistency. Please try again.' });

  } catch (error) {
    console.error('[confirmBooking Error]:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};