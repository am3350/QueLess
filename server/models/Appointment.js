const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: [true, 'Service ID is required']
  },
  tokenNumber: {
    type: String,
    required: [true, 'Token number is required'],
    trim: true
  },
  date: {
    type: Date,
    required: [true, 'Appointment date is required']
  },
  timeSlot: {
    type: String,
    required: [true, 'Time slot is required'],
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'serving', 'completed', 'cancelled'],
    default: 'pending'
  },
  queuePosition: {
    type: Number,
    default: 0
  },
  estimatedWaitTime: {
    type: Number,
    default: 0 // in minutes
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index to speed up slot and duplicate checks
appointmentSchema.index({ serviceId: 1, date: 1, timeSlot: 1 });
appointmentSchema.index({ serviceId: 1, date: 1, status: 1 });
appointmentSchema.index({ date: 1, tokenNumber: 1 }, { unique: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
