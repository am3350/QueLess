const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Service = require('../models/Service');
const Token = require('../models/Token');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const { generateToken } = require('../services/tokenService');
const { recalculateQueue } = require('../services/queueService');
const { sendEmail } = require('../services/emailService');

const DEFAULT_TIME_SLOTS = [
  '09:00 - 09:30',
  '09:30 - 10:00',
  '10:00 - 10:30',
  '10:30 - 11:00',
  '11:00 - 11:30',
  '11:30 - 12:00',
  '12:00 - 12:30',
  '12:30 - 13:00',
  '13:00 - 13:30',
  '13:30 - 14:00',
  '14:00 - 14:30',
  '14:30 - 15:00',
  '15:00 - 15:30',
  '15:30 - 16:00',
  '16:00 - 16:30',
  '16:30 - 17:00'
];

// @route   GET /api/appointments/me
// @desc    Get user's appointments
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    const appointments = await Appointment.find({ userId: req.user._id })
      .populate('serviceId', 'name description avgDuration')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/appointments
// @desc    Get all appointments (Admin only)
// @access  Private/Admin
router.get('/', auth, adminOnly, async (req, res) => {
  try {
    const { status, serviceId, date } = req.query;
    let query = {};
    if (status && status !== 'all') query.status = status;
    if (serviceId && serviceId !== 'all') query.serviceId = serviceId;
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      query.date = { $gte: start, $lte: end };
    }

    const appointments = await Appointment.find(query)
      .populate('userId', 'name email phone')
      .populate('serviceId', 'name prefix')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/appointments/available-slots
// @desc    Get available time slots for a service on a date
// @access  Private
router.get('/available-slots', auth, async (req, res) => {
  try {
    const { serviceId, date } = req.query;

    if (!serviceId || !date) {
      return res.status(400).json({ success: false, message: 'serviceId and date are required' });
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    // Fetch existing appointments for the day
    const appointments = await Appointment.find({
      serviceId,
      date: { $gte: targetDate, $lt: nextDay },
      status: { $ne: 'cancelled' }
    });

    // Check availability per slot
    const slotsInfo = DEFAULT_TIME_SLOTS.map(slot => {
      const bookingsCount = appointments.filter(a => a.timeSlot === slot).length;
      return {
        slot,
        bookingsCount,
        maxCapacity: service.counterCount,
        available: bookingsCount < service.counterCount
      };
    });

    res.status(200).json({ success: true, data: slotsInfo });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/appointments/book
// @desc    Book a new appointment and generate a queue token
// @access  Private
router.post('/book', auth, async (req, res) => {
  try {
    const { serviceId, date, timeSlot } = req.body;

    if (!serviceId || !date || !timeSlot) {
      return res.status(400).json({ success: false, message: 'serviceId, date, and timeSlot are required' });
    }

    const service = await Service.findById(serviceId);
    if (!service || !service.isActive) {
      return res.status(404).json({ success: false, message: 'Active service not found' });
    }

    const bookingDate = new Date(date);
    bookingDate.setHours(0, 0, 0, 0);

    // Concurrency Check: Verify booking capacity for the specific time slot
    const startOfDay = new Date(bookingDate);
    const endOfDay = new Date(bookingDate);
    endOfDay.setHours(23, 59, 59, 999);

    const slotBookings = await Appointment.countDocuments({
      serviceId,
      date: { $gte: startOfDay, $lte: endOfDay },
      timeSlot,
      status: { $ne: 'cancelled' }
    });

    if (slotBookings >= service.counterCount) {
      return res.status(400).json({
        success: false,
        message: 'Concurrency limit reached: This time slot is fully booked. Please select another slot.'
      });
    }

    // Daily service capacity limit check
    const totalDailyBookings = await Appointment.countDocuments({
      serviceId,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $ne: 'cancelled' }
    });

    if (totalDailyBookings >= service.maxCapacity) {
      return res.status(400).json({
        success: false,
        message: 'Daily capacity limit reached: Maximum bookings for this service on this date has been met.'
      });
    }

    // Generate daily sequential unique token
    const tokenNumber = await generateToken(service, bookingDate);

    // Calculate queue position & wait time
    const waitingCount = await Appointment.countDocuments({
      serviceId,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: ['confirmed', 'pending'] }
    });

    const queuePosition = waitingCount + 1;
    const estimatedWaitTime = Math.ceil((queuePosition * service.avgDuration) / service.counterCount);

    const appointment = await Appointment.create({
      userId: req.user._id,
      serviceId,
      tokenNumber,
      date: bookingDate,
      timeSlot,
      status: 'confirmed', // Set default confirmed to enter active queue
      queuePosition,
      estimatedWaitTime
    });

    // Create Token tracking entry
    await Token.create({
      appointmentId: appointment._id,
      tokenNumber,
      currentlyServing: false
    });

    // Broadcast live socket queue update
    const io = req.app.get('io');
    recalculateQueue(serviceId, bookingDate, io);

    // Send email alert
    await sendEmail({
      to: req.user.email,
      subject: `QueueLess Booking Confirmed - Token: ${tokenNumber}`,
      text: `Hello ${req.user.name},\n\nYour appointment is confirmed for ${service.name}.\nDate: ${date}\nTime Slot: ${timeSlot}\nToken Number: ${tokenNumber}\nEstimated wait time: ${estimatedWaitTime} mins.\n\nThank you for using QueueLess!`
    });

    res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/appointments/:id/cancel
// @desc    Cancel an active appointment and re-sequence waiting queue
// @access  Private
router.post('/:id/cancel', auth, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id).populate('serviceId');
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Ownership check
    if (appointment.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this appointment' });
    }

    if (appointment.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Appointment is already cancelled' });
    }

    appointment.status = 'cancelled';
    appointment.queuePosition = 0;
    appointment.estimatedWaitTime = 0;
    await appointment.save();

    // Mark corresponding token status
    await Token.findOneAndUpdate(
      { appointmentId: appointment._id },
      { currentlyServing: false }
    );

    // Recalculate remaining queue positions dynamically & broadcast queue update
    const io = req.app.get('io');
    await recalculateQueue(appointment.serviceId._id, appointment.date, io);

    // Send cancel notification email
    await sendEmail({
      to: req.user.email,
      subject: `QueueLess Booking Cancelled - Token: ${appointment.tokenNumber}`,
      text: `Hello,\n\nYour appointment for ${appointment.serviceId.name} with Token Number ${appointment.tokenNumber} has been successfully cancelled.\n\nIf this was a mistake, you can book a new appointment at any time.`
    });

    res.status(200).json({ success: true, message: 'Appointment cancelled successfully', data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
