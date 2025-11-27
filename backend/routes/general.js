const express = require('express');
const path = require('path');
const fs = require('fs');
const router = express.Router();

// We'll pass the authenticateToken middleware as a parameter if needed
let authenticateToken;

const setDependencies = (authMiddleware) => {
  authenticateToken = authMiddleware;
  
  // Define routes after dependencies are set
  defineRoutes();
};

// Function to define routes after dependencies are set
const defineRoutes = () => {
  // Health check endpoint
  router.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'EventHub API is running' });
  });

  // The "catchall" handler: for any request that doesn't
  // match one above, send back React's index.html file.
  // But only for non-API requests
  router.get('*', (req, res) => {
    // Don't serve frontend for API requests
    if (req.path.startsWith('/api/')) {
      // Let the API routes handle this
      return res.status(404).json({ error: 'API endpoint not found' });
    }
    
    const indexPath = path.join(__dirname, '../../build/index.html');
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      res.status(404).json({ 
        error: 'Frontend not built yet', 
        message: 'Please run "npm run build" to build the frontend application first.' 
      });
    }
  });
};

module.exports = { 
  router, 
  setDependencies
};