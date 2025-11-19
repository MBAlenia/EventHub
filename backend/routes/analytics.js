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
      
      const getAllAnalyticsQuery = `
        SELECT 
          id,
          metricName AS metricname,
          value,
          description,
          lastUpdated AS lastupdated
        FROM analytics
      `;
      const result = await client.query(getAllAnalyticsQuery);
      
      res.json(result.rows);
    } catch (err) {
      console.error('Get analytics error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  
  // Get detailed analytics data for advanced visualization
  router.get('/detailed', authenticateToken, async (req, res) => {
    try {
      // Only allow organizers and admins to access analytics
      if (req.user.role === 'member') {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      // Get events data with additional details for visualization
      const getEventsQuery = `
        SELECT 
          id, title, date, participants, category, status, createdat
        FROM events
        ORDER BY date DESC
      `;
      const eventsResult = await client.query(getEventsQuery);
      
      // Get user participation data
      const getUserParticipationQuery = `
        SELECT 
          u.department, COUNT(er.id) as participation_count
        FROM users u
        LEFT JOIN event_registrations er ON u.id = er.user_id
        GROUP BY u.department
        ORDER BY participation_count DESC
      `;
      const userParticipationResult = await client.query(getUserParticipationQuery);
      
      // Get category distribution
      const getCategoryDistributionQuery = `
        SELECT 
          category, COUNT(*) as event_count
        FROM events
        WHERE category IS NOT NULL
        GROUP BY category
        ORDER BY event_count DESC
      `;
      const categoryDistributionResult = await client.query(getCategoryDistributionQuery);
      
      // Get event status distribution
      const getStatusDistributionQuery = `
        SELECT 
          status, COUNT(*) as event_count
        FROM events
        GROUP BY status
        ORDER BY event_count DESC
      `;
      const statusDistributionResult = await client.query(getStatusDistributionQuery);
      
      // Get participation trends (events per month)
      const getParticipationTrendsQuery = `
        SELECT 
          DATE_TRUNC('month', date) as month,
          COUNT(*) as event_count,
          SUM(participants) as total_participants
        FROM events
        WHERE date IS NOT NULL
        GROUP BY DATE_TRUNC('month', date)
        ORDER BY month
      `;
      const participationTrendsResult = await client.query(getParticipationTrendsQuery);
      
      res.json({
        events: eventsResult.rows,
        userParticipation: userParticipationResult.rows,
        categoryDistribution: categoryDistributionResult.rows,
        statusDistribution: statusDistributionResult.rows,
        participationTrends: participationTrendsResult.rows
      });
    } catch (err) {
      console.error('Get detailed analytics error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
};

module.exports = { 
  router, 
  setDependencies
};