const Appointment = require('../models/Appointment');
const Service = require('../models/Service');

/**
 * Recalculate queue positions and estimated wait times for a given service and date.
 * FIFO order for active (confirmed/pending) appointments.
 * Broadcasts the updated state to the Socket.io service room.
 * 
 * @param {string} serviceId - The ID of the service
 * @param {Date} date - The date of the queue
 * @param {Object} io - Socket.io server instance (optional)
 */
const recalculateQueue = async (serviceId, date, io = null) => {
  try {
    const service = await Service.findById(serviceId);
    if (!service) return;

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // Fetch all active appointments waiting in line
    const waitingAppointments = await Appointment.find({
      serviceId,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: ['confirmed', 'pending'] }
    }).sort({ createdAt: 1 }); // FIFO sorting

    // Update position and wait times
    const updatePromises = waitingAppointments.map(async (appt, index) => {
      appt.queuePosition = index + 1;
      
      // Estimated wait time logic based on number of counters
      // wait_time = (position * avgDuration) / counters
      appt.estimatedWaitTime = Math.ceil(
        ((index + 1) * service.avgDuration) / service.counterCount
      );
      
      return appt.save();
    });

    await Promise.all(updatePromises);

    // Fetch currently serving token
    const servingAppt = await Appointment.findOne({
      serviceId,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: 'serving'
    });

    // Broadcast update via socket if instance is passed
    if (io) {
      const dateString = startOfDay.toISOString().split('T')[0];
      io.to(`service_${serviceId}`).emit('queue:update', {
        serviceId,
        date: dateString,
        currentlyServing: servingAppt ? servingAppt.tokenNumber : 'None',
        waitingCount: waitingAppointments.length
      });
      console.log(`[Socket] Broadcasted queue:update for service ${serviceId} on ${dateString}`);
    }
  } catch (error) {
    console.error('Error recalculating queue:', error);
  }
};

module.exports = {
  recalculateQueue
};
