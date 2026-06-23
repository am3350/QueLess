const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Service = require('../models/Service');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');

// @route   GET /api/analytics/dashboard
// @desc    Get dashboard metrics, charts data (daily bookings, service share, wait trends)
// @access  Private/Admin
router.get('/dashboard', auth, adminOnly, async (req, res) => {
  try {
    let { startDate, endDate } = req.query;

    const end = endDate ? new Date(endDate) : new Date();
    end.setHours(23, 59, 59, 999);

    const start = startDate ? new Date(startDate) : new Date();
    if (!startDate) {
      start.setDate(start.getDate() - 7); // Default to last 7 days
    }
    start.setHours(0, 0, 0, 0);

    // 1. Overall stats (total, active, completed, cancelled) in date range
    const totalAppointments = await Appointment.countDocuments({
      date: { $gte: start, $lte: end }
    });

    const activeQueue = await Appointment.countDocuments({
      date: { $gte: start, $lte: end },
      status: { $in: ['confirmed', 'pending', 'serving'] }
    });

    const completedCount = await Appointment.countDocuments({
      date: { $gte: start, $lte: end },
      status: 'completed'
    });

    const cancelledCount = await Appointment.countDocuments({
      date: { $gte: start, $lte: end },
      status: 'cancelled'
    });

    const completionRate = totalAppointments > 0 ? Math.round((completedCount / totalAppointments) * 100) : 0;

    // 2. Bar chart: appointments per day (last 7 days / in range)
    const appointmentsPerDay = await Appointment.aggregate([
      {
        $match: {
          date: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          date: "$_id",
          count: 1,
          _id: 0
        }
      }
    ]);

    // 3. Line chart: average wait time trend per day
    const avgWaitTimePerDay = await Appointment.aggregate([
      {
        $match: {
          date: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          avgWaitTime: { $avg: "$estimatedWaitTime" }
        }
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          date: "$_id",
          avgWaitTime: { $round: ["$avgWaitTime", 0] },
          _id: 0
        }
      }
    ]);

    // 4. Pie chart: appointments by service
    const appointmentsByService = await Appointment.aggregate([
      {
        $match: {
          date: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: "$serviceId",
          count: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: "services",
          localField: "_id",
          foreignField: "_id",
          as: "serviceInfo"
        }
      },
      { $unwind: "$serviceInfo" },
      {
        $project: {
          name: "$serviceInfo.name",
          count: 1,
          _id: 0
        }
      }
    ]);

    // Overall average wait time in this range
    const avgWaitResult = await Appointment.aggregate([
      {
        $match: {
          date: { $gte: start, $lte: end },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: null,
          avgWait: { $avg: "$estimatedWaitTime" }
        }
      }
    ]);
    const overallAvgWait = avgWaitResult.length > 0 ? Math.round(avgWaitResult[0].avgWait) : 15;

    res.status(200).json({
      success: true,
      data: {
        stats: {
          activeQueue,
          totalAppointments,
          completedCount,
          cancelledCount,
          completionRate,
          avgWaitTime: overallAvgWait
        },
        appointmentsPerDay,
        avgWaitTimePerDay,
        appointmentsByService
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/analytics/export
// @desc    Export appointments to JSON (client can transform to CSV)
// @access  Private/Admin
router.get('/export', auth, adminOnly, async (req, res) => {
  try {
    let { startDate, endDate } = req.query;

    const end = endDate ? new Date(endDate) : new Date();
    end.setHours(23, 59, 59, 999);

    const start = startDate ? new Date(startDate) : new Date();
    if (!startDate) {
      start.setDate(start.getDate() - 30); // Default to last 30 days for exports
    }
    start.setHours(0, 0, 0, 0);

    const appointments = await Appointment.find({
      date: { $gte: start, $lte: end }
    })
      .populate('userId', 'name email phone')
      .populate('serviceId', 'name prefix')
      .sort({ date: 1 });

    res.status(200).json({ success: true, data: appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
