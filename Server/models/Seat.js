const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema({
  eventId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Event', 
    required: true 
  },
  seatNumber: {
     type: Number, 
     required: true 
    },
  status: { 
    type: String, 
    enum: ['available', 'reserved', 'booked'], 
    default: 'available',
    required: true
  },
  lockedBy: {
     type: String, 
     default: null 
    },
  lockExpiresAt: {
     type: Date, 
     default: null 
    }
}, 
{ timestamps: true })

seatSchema.index({ eventId: 1, seatNumber: 1 }, { unique: true });
seatSchema.index({ status: 1 });
seatSchema.index({ lockExpiresAt: 1 });

module.exports = mongoose.model('Seat', seatSchema);