const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Service name is required'],
    unique: true,
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Service description is required'],
    trim: true
  },
  avgDuration: {
    type: Number,
    required: [true, 'Average duration (minutes) is required'],
    min: [1, 'Average duration must be at least 1 minute']
  },
  prefix: {
    type: String,
    required: [true, 'Service prefix code is required (e.g. GC, BT)'],
    unique: true,
    uppercase: true,
    trim: true,
    minlength: [1, 'Prefix must be at least 1 character'],
    maxlength: [4, 'Prefix cannot exceed 4 characters']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  maxCapacity: {
    type: Number,
    required: [true, 'Maximum daily or slot capacity is required'],
    min: [1, 'Maximum capacity must be at least 1']
  },
  counterCount: {
    type: Number,
    default: 1,
    min: [1, 'Counter count must be at least 1']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Service', serviceSchema);
