const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Service = require('../models/Service');
const Token = require('../models/Token');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const { recalculateQueue } = require('../services/queueService');
const { sendEmail } = require('../services/emailService');

// @route   GET /api/queue/status/:serviceId
// @desc    Get live queue status for a specific service
// @access  Private
router.get('/status/:serviceId', auth, async (req, res) => {
  try {
    const { serviceId } = req.params;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    // Get serving token
    const servingAppt = await Appointment.findOne({
      serviceId,
      date: { $gte: today, $lte: endOfDay },
      status: 'serving'
    }).populate('userId', 'name phone');

    // Get waiting queue
    const waitingQueue = await Appointment.find({
      serviceId,
      date: { $gte: today, $lte: endOfDay },
      status: { $in: ['confirmed', 'pending'] }
    })
      .sort({ createdAt: 1 })
      .populate('userId', 'name phone');

    res.status(200).json({
      success: true,
      data: {
        currentlyServing: servingAppt ? {
          appointmentId: servingAppt._id,
          tokenNumber: servingAppt.tokenNumber,
          userName: servingAppt.userId.name,
          phone: servingAppt.userId.phone
        } : null,
        waitingQueue: waitingQueue.map(q => ({
          appointmentId: q._id,
          tokenNumber: q.tokenNumber,
          queuePosition: q.queuePosition,
          estimatedWaitTime: q.estimatedWaitTime,
          userName: q.userId.name,
          timeSlot: q.timeSlot
        }))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/queue/next
// @desc    Admin calls the next token in the queue for a service
// @access  Private/Admin
router.post('/next', auth, adminOnly, async (req, res) => {
  try {
    const { serviceId } = req.body;
    if (!serviceId) {
      return res.status(400).json({ success: false, message: 'serviceId is required' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    // 1. If there's an existing serving token for this service, we should complete it or at least stop serving it.
    // Let's set any currently serving tokens to 'completed' or keep it simple.
    // For flow, let's complete any current serving appointments.
    const activeServing = await Appointment.findOne({
      serviceId,
      date: { $gte: today, $lte: endOfDay },
      status: 'serving'
    });

    if (activeServing) {
      activeServing.status = 'completed';
      activeServing.queuePosition = 0;
      activeServing.estimatedWaitTime = 0;
      await activeServing.save();

      await Token.findOneAndUpdate(
        { appointmentId: activeServing._id },
        { currentlyServing: false, completedAt: new Date() }
      );
    }

    // 2. Fetch the next confirmed/pending appointment (FIFO)
    const nextAppt = await Appointment.findOne({
      serviceId,
      date: { $gte: today, $lte: endOfDay },
      status: { $in: ['confirmed', 'pending'] }
    }).sort({ createdAt: 1 }).populate('userId');

    if (!nextAppt) {
      // Recalculate anyway to sync rooms
      const io = req.app.get('io');
      await recalculateQueue(serviceId, today, io);

      return res.status(200).json({
        success: true,
        message: 'No more customers in the queue for this service.',
        data: null
      });
    }

    // 3. Mark next appointment as serving
    nextAppt.status = 'serving';
    nextAppt.queuePosition = 0;
    nextAppt.estimatedWaitTime = 0;
    await nextAppt.save();

    // 4. Update Token entry
    await Token.findOneAndUpdate(
      { appointmentId: nextAppt._id },
      { currentlyServing: true, calledAt: new Date() }
    );

    // Recalculate remaining queue positions
    const io = req.app.get('io');
    await recalculateQueue(serviceId, today, io);

    // 5. Emit Real-time alerts
    if (io) {
      // Emit targeted alerts to the specific user's room
      io.to(`user_${nextAppt.userId._id}`).emit('token:called', {
        appointmentId: nextAppt._id,
        tokenNumber: nextAppt.tokenNumber
      });
      io.to(`user_${nextAppt.userId._id}`).emit('token:serving', {
        appointmentId: nextAppt._id,
        tokenNumber: nextAppt.tokenNumber
      });
    }

    // 6. Send email notification
    await sendEmail({
      to: nextAppt.userId.email,
      subject: `Your Turn! Token Called - ${nextAppt.tokenNumber}`,
      text: `Hello ${nextAppt.userId.name},\n\nYour Token ${nextAppt.tokenNumber} is now being called! Please proceed to the service counter immediately.\n\nThank you for waiting.`
    });

    res.status(200).json({
      success: true,
      message: `Token ${nextAppt.tokenNumber} called next.`,
      data: nextAppt
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/queue/complete/:id
// @desc    Admin marks an appointment as completed
// @access  Private/Admin
router.post('/complete/:id', auth, adminOnly, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (appointment.status === 'completed') {
      return res.status(400).json({ success: false, message: 'Appointment is already completed' });
    }

    appointment.status = 'completed';
    appointment.queuePosition = 0;
    appointment.estimatedWaitTime = 0;
    await appointment.save();

    await Token.findOneAndUpdate(
      { appointmentId: appointment._id },
      { currentlyServing: false, completedAt: new Date() }
    );

    // Recalculate queue & broadcast
    const io = req.app.get('io');
    await recalculateQueue(appointment.serviceId, appointment.date, io);

    res.status(200).json({ success: true, message: 'Appointment marked as completed', data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
