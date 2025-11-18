const express = require('express');
const router = express.Router();

// We'll pass the database client and authenticateToken middleware as parameters
let client;
let authenticateToken;

const setDependencies = (dbClient, authMiddleware) => {
  client = dbClient;
  authenticateToken = authMiddleware;
  
  // Define routes after dependencies are set
  defineRoutes();
};

// Function to define routes after dependencies are set
const defineRoutes = () => {
  // Get all analytics data
  router.get('/', authenticateToken, async (req, res) => {
    try {
      // Only allow organizers and admins to access analytics
      if (req.user.role === 'member') {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const getAllAnalyticsQuery = 'SELECT * FROM analytics';
      const result = await client.query(getAllAnalyticsQuery);
      
      res.json(result.rows);
    } catch (err) {
      console.error('Get analytics error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
};

module.exports = { 
  router, 
  setDependencies
};