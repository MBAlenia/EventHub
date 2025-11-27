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

// Import migration runner
const { runMigrations } = require('./run-migrations');

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:3001",
  credentials: true
}));
app.use(express.json());

// Removed static file serving code since nginx handles this in Docker setup
// The warning "Build directory not found. Frontend files will not be served." 
// was appearing because the backend was looking for frontend files that don't 
// exist in the backend container in this Docker setup.

// Middleware to authorize admin users
function authorizeAdmin(req, res, next) {
  if (req.user.role !== 'admin' && req.user.role !== 'super-admin') {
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
console.log('Setting up route dependencies');
setAuthDatabaseClient(client);
console.log('Auth database client set');
// Set SECRET_KEY for auth router
setSecretKey(SECRET_KEY);
console.log('Auth secret key set');
setUsersDependencies(client, authenticateToken, authorizeAdmin);
console.log('Users dependencies set');
setEventsDependencies(client, authenticateToken);
console.log('Events dependencies set');
setProposalsDependencies(client, authenticateToken);
console.log('Proposals dependencies set');
setNotificationsDependencies(client, authenticateToken);
console.log('Notifications dependencies set');
setAnalyticsDependencies(client, authenticateToken);
console.log('Analytics dependencies set');
setGamificationDependencies(client, authenticateToken, authorizeAdmin);
console.log('Gamification dependencies set');
setEventRegistrationsDependencies(client, authenticateToken, authorizeAdmin);
console.log('Event registrations dependencies set');
setGeneralDependencies(authenticateToken);
console.log('General dependencies set');
// Add settings dependencies
setSettingsDependencies(client, authenticateToken, authorizeAdmin);
console.log('Settings dependencies set');
// Add saved searches dependencies
setSavedSearchesDependencies(client, authenticateToken);
console.log('Saved searches dependencies set');

console.log('All dependencies set');

// Use route modules
console.log('Registering route modules');
app.use('/api/auth', authRouter);
console.log('Auth router registered');
app.use('/api/users', usersRouter);
console.log('Users router registered');
app.use('/api/events', eventsRouter);
console.log('Events router registered');
app.use('/api/proposals', proposalsRouter);
console.log('Proposals router registered');
app.use('/api/notifications', notificationsRouter);
console.log('Notifications router registered');
app.use('/api/analytics', analyticsRouter);
console.log('Analytics router registered');
app.use('/api/gamification', gamificationRouter);
console.log('Gamification router registered');
app.use('/api/event-registrations', eventRegistrationsRouter);
console.log('Event registrations router registered');
app.use('/api/settings', settingsRouter);
console.log('Settings router registered');
app.use('/api/saved-searches', savedSearchesRouter);
console.log('Saved searches router registered');
app.use('/', generalRouter);
console.log('General router registered');

console.log('All routers registered');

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

// Function to initialize the database and run migrations
async function initializeApp() {
  try {
    await client.connect();
    console.log('Connected to the PostgreSQL database.');
    
    const initSuccess = await initializeDatabase(client);
    if (!initSuccess) {
      console.error('Database initialization failed, but continuing with application startup');
    }
    console.log('Database initialization completed successfully.');
    
    // Run migrations
    try {
      await runMigrations();
      console.log('Migrations completed');
    } catch (error) {
      console.error('Error running migrations:', error.message);
      console.log('Continuing with application startup despite migration errors');
    }
    
    // Insert sample data
    try {
      await insertSampleData(client, sendNotificationToUser);
      console.log('Sample data initialization completed');
    } catch (error) {
      console.error('Error inserting sample data:', error.message);
      console.log('Continuing with application startup despite sample data errors');
    }
    
    // Start server
    server.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Error initializing application:', err.message);
    console.log('Attempting to start server anyway...');
    // Try to start server even if initialization fails
    try {
      server.listen(PORT, () => {
        console.log(`Server is running on port ${PORT} despite initialization errors`);
      });
    } catch (serverError) {
      console.error('Error starting server:', serverError.message);
      process.exit(1);
    }
  }
}

// Initialize the application
console.log('Starting EventHub backend application...');
initializeApp();