const Seat = require('../models/Seat');
const Reservation = require('../models/Reservation');

const cleanExpiredReservations = async () => {
  try {
    const now = new Date();
    
    const expiredSeatsResult = await Seat.updateMany(
      {
        status: 'reserved',
        lockExpiresAt: { $lt: now }
      },
      {
        $set: { status: 'available' },
        $unset: { lockedBy: "", lockExpiresAt: "" }
      }
    );

    const expiredReservationsResult = await Reservation.deleteMany({
      expiresAt: { $lt: now }
    });

    if (expiredSeatsResult.modifiedCount > 0 || expiredReservationsResult.deletedCount > 0) {
      console.log(`[Cleanup] Released ${expiredSeatsResult.modifiedCount} expired seat locks and deleted ${expiredReservationsResult.deletedCount} expired reservation records.`);
    }
  } catch (error) {
    console.error('[Cleanup Error] Error cleaning up expired reservations:', error);
  }
};

module.exports = cleanExpiredReservations;
