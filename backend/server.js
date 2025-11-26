const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Add socket.io
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const PORT = process.env.PORT || process.env.BACKEND_PORT || 5002;
const SECRET_KEY = process.env.SECRET_KEY || process.env.JWT_SECRET_PROD || 'eventhub_secret_key';

// Import database module
const { client, initializeDatabase, insertSampleData } = require('./modules/database');

// Middleware
app.use(cors());
app.use(express.json());

// Removed static file serving code since nginx handles this in Docker setup
// The warning "Build directory not found. Frontend files will not be served." 
// was appearing because the backend was looking for frontend files that don't 
// exist in the backend container in this Docker setup.

// Middleware to authorize admin users
function authorizeAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

// Import route modules
const { router: authRouter, setDatabaseClient: setAuthDatabaseClient, setSecretKey, authenticateToken } = require('./routes/auth');
const { router: usersRouter, setDependencies: setUsersDependencies } = require('./routes/users');
const { router: eventsRouter, setDependencies: setEventsDependencies } = require('./routes/events');
const { router: proposalsRouter, setDependencies: setProposalsDependencies } = require('./routes/proposals');
const { router: notificationsRouter, setDependencies: setNotificationsDependencies } = require('./routes/notifications');
const { router: analyticsRouter, setDependencies: setAnalyticsDependencies } = require('./routes/analytics');
const { router: gamificationRouter, setDependencies: setGamificationDependencies } = require('./routes/gamification');
const { router: eventRegistrationsRouter, setDependencies: setEventRegistrationsDependencies } = require('./routes/eventRegistrations');
const { router: generalRouter, setDependencies: setGeneralDependencies } = require('./routes/general');
// Add settings route
const { router: settingsRouter, setDependencies: setSettingsDependencies } = require('./routes/settings');
// Add saved searches route
const { router: savedSearchesRouter, setDependencies: setSavedSearchesDependencies } = require('./routes/savedSearches');

// Import socket module
const { initializeSocket, sendNotificationToUser } = require('./modules/socket');

// Set up dependencies for route modules
setAuthDatabaseClient(client);
// Set SECRET_KEY for auth router
setSecretKey(SECRET_KEY);
setUsersDependencies(client, authenticateToken, authorizeAdmin);
setEventsDependencies(client, authenticateToken);
setProposalsDependencies(client, authenticateToken);
setNotificationsDependencies(client, authenticateToken);
setAnalyticsDependencies(client, authenticateToken);
setGamificationDependencies(client, authenticateToken, authorizeAdmin);
setEventRegistrationsDependencies(client, authenticateToken, authorizeAdmin);
setGeneralDependencies(authenticateToken);
// Add settings dependencies
setSettingsDependencies(client, authenticateToken, authorizeAdmin);
// Add saved searches dependencies
setSavedSearchesDependencies(client, authenticateToken);

// Use route modules
app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/events', eventsRouter);
app.use('/api/proposals', proposalsRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/gamification', gamificationRouter);
app.use('/api/event-registrations', eventRegistrationsRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/saved-searches', savedSearchesRouter);
app.use('/', generalRouter);

// Create HTTP server and attach Socket.IO
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || "*", // In production, restrict this to your frontend domain
    methods: ["GET", "POST"]
  }
});

// Initialize socket
initializeSocket(io);

// Initialize database and start server
initializeDatabase(client)
  .then(success => {
    if (success) {
      // Insert sample data if tables are empty
      insertSampleData(client, sendNotificationToUser)
        .then(() => {
          console.log('Sample data initialization completed');
        })
        .catch(err => {
          console.error('Error inserting sample data:', err.message);
        });
    }
  })
  .catch(err => {
    console.error('Error initializing database:', err.message);
  });

// Start server
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});