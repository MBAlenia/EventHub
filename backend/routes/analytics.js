const express = require('express');
const router = express.Router();

// We'll pass the database client and authenticateToken middleware as parameters
let client;
let authenticateToken;
let routesDefined = false;

const setDependencies = (dbClient, authMiddleware) => {
  client = dbClient;
  authenticateToken = authMiddleware;
  
  // Only define routes if they haven't been defined yet
  if (!routesDefined) {
    defineRoutes();
    routesDefined = true;
  }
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
  
  // Generate custom report
  router.post('/reports', authenticateToken, async (req, res) => {
    try {
      // Only allow organizers and admins to generate reports
      if (req.user.role === 'member') {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const { reportType, startDate, endDate, filters } = req.body;
      
      let query = '';
      let queryParams = [];
      
      switch (reportType) {
        case 'event_summary':
          query = `
            SELECT 
              title,
              date,
              participants,
              category,
              status
            FROM events
            WHERE date >= $1 AND date <= $2
          `;
          queryParams = [startDate, endDate];
          break;
          
        case 'participant_summary':
          query = `
            SELECT 
              e.title,
              COUNT(er.id) as participant_count,
              e.maxParticipants
            FROM events e
            LEFT JOIN event_registrations er ON e.id = er.event_id
            WHERE e.date >= $1 AND e.date <= $2
            GROUP BY e.id, e.title, e.maxParticipants
            ORDER BY participant_count DESC
          `;
          queryParams = [startDate, endDate];
          break;
          
        case 'category_analysis':
          query = `
            SELECT 
              category,
              COUNT(*) as event_count,
              AVG(participants) as avg_participants
            FROM events
            WHERE date >= $1 AND date <= $2 AND category IS NOT NULL
            GROUP BY category
            ORDER BY event_count DESC
          `;
          queryParams = [startDate, endDate];
          break;
          
        default:
          return res.status(400).json({ error: 'Invalid report type' });
      }
      
      const result = await client.query(query, queryParams);
      
      res.json({
        reportType,
        data: result.rows,
        generatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.error('Generate report error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  
  // Export data as CSV
  router.get('/export/csv', authenticateToken, async (req, res) => {
    try {
      // Only allow organizers and admins to export data
      if (req.user.role === 'member') {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const { dataType } = req.query;
      
      let query = '';
      let filename = 'export.csv';
      
      switch (dataType) {
        case 'events':
          query = `
            SELECT 
              id,
              title,
              description,
              date,
              time,
              location,
              participants,
              category,
              status
            FROM events
            ORDER BY date DESC
          `;
          filename = 'events_export.csv';
          break;
          
        case 'users':
          query = `
            SELECT 
              id,
              name,
              email,
              role,
              department,
              joindate
            FROM users
            ORDER BY joindate DESC
          `;
          filename = 'users_export.csv';
          break;
          
        case 'registrations':
          query = `
            SELECT 
              er.id,
              e.title as event_title,
              u.name as user_name,
              u.email as user_email,
              er.registration_date
            FROM event_registrations er
            JOIN events e ON er.event_id = e.id
            JOIN users u ON er.user_id = u.id
            ORDER BY er.registration_date DESC
          `;
          filename = 'registrations_export.csv';
          break;
          
        default:
          return res.status(400).json({ error: 'Invalid data type' });
      }
      
      const result = await client.query(query);
      
      // Convert to CSV format
      const headers = Object.keys(result.rows[0] || {}).join(',');
      const rows = result.rows.map(row => 
        Object.values(row).map(value => 
          `"${String(value).replace(/"/g, '""')}"`
        ).join(',')
      );
      
      const csv = [headers, ...rows].join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.status(200).send(csv);
    } catch (err) {
      console.error('Export CSV error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
};

module.exports = { 
  router, 
  setDependencies
};