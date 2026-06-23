const Appointment = require('../models/Appointment');

/**
 * Generates a sequential unique token for a service on a given date.
 * Format: [PREFIX]-[001, 002, ...]
 * @param {Object} service - Service mongoose document
 * @param {Date} date - Date of the appointment
 */
const generateToken = async (service, date) => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  // Find all appointments for this service on this day (including cancelled ones to preserve unique counts)
  const count = await Appointment.countDocuments({
    serviceId: service._id,
    date: {
      $gte: startOfDay,
      $lte: endOfDay
    }
  });

  const sequentialNumber = count + 1;
  const paddedNumber = String(sequentialNumber).padStart(3, '0');
  
  return `${service.prefix}-${paddedNumber}`;
};

module.exports = {
  generateToken
};
