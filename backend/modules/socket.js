// Socket.IO module for handling real-time notifications

// Store connected users
const connectedUsers = new Map();

// Reference to the io instance
let ioInstance;

// Function to initialize socket.io
const initializeSocket = (io) => {
  ioInstance = io;
  
  // Socket.IO connection handling
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);
    
    // When a user authenticates, store their socket
    socket.on('authenticate', (userId) => {
      connectedUsers.set(userId, socket.id);
      console.log(`User ${userId} authenticated with socket ${socket.id}`);
    });
    
    // Handle disconnection
    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
      // Remove user from connected users map
      for (let [userId, socketId] of connectedUsers) {
        if (socketId === socket.id) {
          connectedUsers.delete(userId);
          break;
        }
      }
    });
  });
};

// Function to send notification to a specific user
const sendNotificationToUser = (userId, notification) => {
  const socketId = connectedUsers.get(userId);
  if (socketId && ioInstance) {
    ioInstance.to(socketId).emit('notification', notification);
  }
};

module.exports = {
  initializeSocket,
  sendNotificationToUser,
  connectedUsers
};