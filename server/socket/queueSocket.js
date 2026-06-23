/**
 * Socket.io events and room management for QueueLess
 * @param {Object} io - Socket.io server instance
 */
module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`⚡ [Socket] Client connected: ${socket.id}`);

    // User joins a private room based on their database ID
    socket.on('join:user', (userId) => {
      if (userId) {
        socket.join(`user_${userId}`);
        console.log(`🚪 [Socket] User ${userId} joined private room user_${userId}`);
      }
    });

    // Client subscribes to updates for a specific service department queue
    socket.on('join:service', ({ serviceId }) => {
      if (serviceId) {
        socket.join(`service_${serviceId}`);
        console.log(`🚪 [Socket] Client ${socket.id} joined service room service_${serviceId}`);
      }
    });

    // Client unsubscribes from a service department queue
    socket.on('leave:service', ({ serviceId }) => {
      if (serviceId) {
        socket.leave(`service_${serviceId}`);
        console.log(`🚪 [Socket] Client ${socket.id} left service room service_${serviceId}`);
      }
    });

    socket.on('disconnect', () => {
      console.log(`❌ [Socket] Client disconnected: ${socket.id}`);
    });
  });
};
