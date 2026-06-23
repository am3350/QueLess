const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema({
  appointmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
    required: [true, 'Appointment ID is required']
  },
  tokenNumber: {
    type: String,
    required: [true, 'Token number is required'],
    trim: true
  },
  currentlyServing: {
    type: Boolean,
    default: false
  },
  calledAt: {
    type: Date
  },
  completedAt: {
    type: Date
  }
});

module.exports = mongoose.model('Token', tokenSchema);
