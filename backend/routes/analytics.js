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
      // Only allow organizers, admins, and super-admins to access analytics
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
      // Check if user is authenticated
      if (!req.user) {
        return res.status(401).json({ error: 'User not authenticated' });
      }
      
      // Only allow organizers, admins, and super-admins to access analytics
      if (req.user.role === 'member') {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      // Get the site filter from query parameters
      const { site } = req.query;
      
      // For admins, filter data by their sites unless a specific site is requested
      let siteFilter = '';
      let siteParams = [];
      
      if (req.user.role === 'admin') {
        // If admin has a specific site filter, check if they belong to that site
        if (site && site !== 'all') {
          // Check if admin belongs to the requested site
          const userSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1 AND site = $2';
          const userSitesResult = await client.query(userSitesQuery, [req.user.userId, site]);
          
          if (userSitesResult.rows.length === 0) {
            // Admin doesn't belong to the requested site
            return res.status(403).json({ error: 'Access denied. You do not have permission to view analytics for this site.' });
          }
          
          // Admin belongs to the site, filter by that site
          siteFilter = ' WHERE e.site = $1';
          siteParams = [site];
        } else if (!site || site === 'all') {
          // No specific site filter, get all sites the admin belongs to
          const userSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1';
          const userSitesResult = await client.query(userSitesQuery, [req.user.userId]);
          const userSites = userSitesResult.rows.map(row => row.site);
          
          if (userSites.length > 0) {
            const placeholders = userSites.map((_, i) => `$${i + 1}`).join(', ');
            siteFilter = ` WHERE e.site IN (${placeholders})`;
            siteParams = userSites;
          } else {
            // Admin has no sites, return empty results
            siteFilter = ' WHERE FALSE';
          }
        }
      } else if (req.user.role === 'super-admin') {
        // For super-admins, apply site filter if provided
        if (site && site !== 'all') {
          siteFilter = ' WHERE e.site = $1';
          siteParams = [site];
        }
        // If no site filter or site is 'all', no filter is applied (can see all sites)
      }
      
      // Get events data with additional details for visualization
      const getEventsQuery = `
        SELECT 
          e.id, e.title, e.date, e.participants, e.category, e.status, e.createdat, e.site, e.siteColor, e.siteFlag
      FROM events e
      ${siteFilter}
      ORDER BY e.date DESC
    `;
    const eventsResult = await client.query(getEventsQuery, siteParams);
    
    // Get user participation data
    const getUserParticipationQuery = `
      SELECT 
        u.department, COUNT(er.id) as participation_count
      FROM users u
      LEFT JOIN event_registrations er ON u.id = er.user_id
      LEFT JOIN events e ON er.event_id = e.id
      WHERE 1=1 ${siteFilter ? (siteFilter === ' WHERE FALSE' ? ' AND FALSE' : siteFilter.replace(/^\s*WHERE\s+/, ' AND ')) : ''}
      GROUP BY u.department
      ORDER BY participation_count DESC
    `;
    console.log('getUserParticipationQuery:', getUserParticipationQuery);
    console.log('siteParams:', siteParams);
    const userParticipationResult = await client.query(getUserParticipationQuery, siteParams);
    
    // Get category distribution
    const getCategoryDistributionQuery = `
      SELECT 
        e.category, COUNT(*) as event_count
      FROM events e
      WHERE e.category IS NOT NULL
      ${siteFilter ? (siteFilter === ' WHERE FALSE' ? ' AND FALSE' : siteFilter.replace(/^\s*WHERE\s+e\./, ' AND e.').replace(/^\s*WHERE\s+/, ' AND ')) : ''}
      GROUP BY e.category
      ORDER BY event_count DESC
    `;
    const categoryDistributionResult = await client.query(getCategoryDistributionQuery, siteParams);
    
    // Get event status distribution
    const getStatusDistributionQuery = `
      SELECT 
        e.status, COUNT(*) as event_count
      FROM events e
      WHERE 1=1 ${siteFilter ? (siteFilter === ' WHERE FALSE' ? ' AND FALSE' : siteFilter.replace(/^\s*WHERE\s+e\./, ' AND e.').replace(/^\s*WHERE\s+/, ' AND ')) : ''}
      GROUP BY e.status
      ORDER BY event_count DESC
    `;
    const statusDistributionResult = await client.query(getStatusDistributionQuery, siteParams);
    
    // Get participation trends (events per month)
    const getParticipationTrendsQuery = `
      SELECT 
        DATE_TRUNC('month', e.date) as month,
        COUNT(*) as event_count,
        SUM(e.participants) as total_participants
      FROM events e
      WHERE e.date IS NOT NULL
      ${siteFilter ? (siteFilter === ' WHERE FALSE' ? ' AND FALSE' : siteFilter.replace(/^\s*WHERE\s+e\./, ' AND e.').replace(/^\s*WHERE\s+/, ' AND ')) : ''}
      GROUP BY DATE_TRUNC('month', e.date)
      ORDER BY month
    `;
    const participationTrendsResult = await client.query(getParticipationTrendsQuery, siteParams);
    
    // Get participation rate by event
    const getParticipationRateQuery = `
      SELECT 
        e.title,
        e.site,
        e.siteColor,
        e.siteFlag,
        e.maxparticipants,
        COUNT(er.id) as actual_participants,
        CASE 
          WHEN e.maxparticipants > 0 THEN 
            ROUND((COUNT(er.id)::DECIMAL / e.maxparticipants) * 100, 2)
          ELSE 0
        END as participation_rate
      FROM events e
      LEFT JOIN event_registrations er ON e.id = er.event_id
      WHERE 1=1 ${siteFilter ? (siteFilter === ' WHERE FALSE' ? ' AND FALSE' : siteFilter.replace(/^\s*WHERE\s+e\./, ' AND e.').replace(/^\s*WHERE\s+/, ' AND ')) : ''}
      GROUP BY e.id, e.title, e.site, e.siteColor, e.siteFlag, e.maxparticipants
      ORDER BY participation_rate DESC
    `;
    const participationRateResult = await client.query(getParticipationRateQuery, siteParams);
    
    // Get overall participation rate by site/country
    let overallParticipationQuery = '';
    let overallParticipationParams = [];
    if (req.user.role === 'admin') {
      // For admins, show stats for their sites only
      const userSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1';
      const userSitesResult = await client.query(userSitesQuery, [req.user.userId]);
      const userSites = userSitesResult.rows.map(row => row.site);
      
      if (userSites.length > 0) {
        const placeholders = userSites.map((_, i) => `$${i + 1}`).join(', ');
        overallParticipationQuery = `
          SELECT 
            e.site as country,
            e.siteColor,
            e.siteFlag,
            COUNT(e.id) as total_events,
            SUM(e.participants) as total_participants,
            SUM(e.maxparticipants) as total_capacity,
            CASE 
              WHEN SUM(e.maxparticipants) > 0 THEN 
                ROUND((SUM(e.participants)::DECIMAL / SUM(e.maxparticipants)) * 100, 2)
              ELSE 0
            END as overall_participation_rate
          FROM events e
          WHERE e.site IN (${placeholders})
          GROUP BY e.site, e.siteColor, e.siteFlag
        `;
        overallParticipationParams = userSites;
      } else {
        // Admin has no sites
        overallParticipationQuery = `
          SELECT 
            e.site as country,
            e.siteColor,
            e.siteFlag,
            COUNT(e.id) as total_events,
            SUM(e.participants) as total_participants,
            SUM(e.maxparticipants) as total_capacity,
            CASE 
              WHEN SUM(e.maxparticipants) > 0 THEN 
                ROUND((SUM(e.participants)::DECIMAL / SUM(e.maxparticipants)) * 100, 2)
              ELSE 0
            END as overall_participation_rate
          FROM events e
          WHERE FALSE
          GROUP BY e.site, e.siteColor, e.siteFlag
        `;
      }
    } else {
      // For super-admins, show all sites or filter by requested site
      if (site && site !== 'all') {
        overallParticipationQuery = `
          SELECT 
            e.site as country,
            e.siteColor,
            e.siteFlag,
            COUNT(e.id) as total_events,
            SUM(e.participants) as total_participants,
            SUM(e.maxparticipants) as total_capacity,
            CASE 
              WHEN SUM(e.maxparticipants) > 0 THEN 
                ROUND((SUM(e.participants)::DECIMAL / SUM(e.maxparticipants)) * 100, 2)
              ELSE 0
            END as overall_participation_rate
          FROM events e
          WHERE e.site = $1
          GROUP BY e.site, e.siteColor, e.siteFlag
        `;
        overallParticipationParams = [site];
      } else {
        overallParticipationQuery = `
          SELECT 
            e.site as country,
            e.siteColor,
            e.siteFlag,
            COUNT(e.id) as total_events,
            SUM(e.participants) as total_participants,
            SUM(e.maxparticipants) as total_capacity,
            CASE 
              WHEN SUM(e.maxparticipants) > 0 THEN 
                ROUND((SUM(e.participants)::DECIMAL / SUM(e.maxparticipants)) * 100, 2)
              ELSE 0
            END as overall_participation_rate
          FROM events e
          GROUP BY e.site, e.siteColor, e.siteFlag
        `;
      }
    }
    const overallParticipationResult = await client.query(overallParticipationQuery, overallParticipationParams);
    
    res.json({
      events: eventsResult.rows,
      userParticipation: userParticipationResult.rows,
      categoryDistribution: categoryDistributionResult.rows,
      statusDistribution: statusDistributionResult.rows,
      participationTrends: participationTrendsResult.rows,
      participationRateByEvent: participationRateResult.rows,
      overallParticipationRate: overallParticipationResult.rows
    });
  } catch (err) {
    console.error('Get detailed analytics error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

  // Generate custom report
  router.post('/reports', authenticateToken, async (req, res) => {
    try {
      // Only allow organizers, admins, and super-admins to generate reports
      if (req.user.role === 'member') {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const { reportType, startDate, endDate, filters } = req.body;
      
      let query = '';
      let queryParams = [];
      
      // Add site filter for admins
      let siteFilter = '';
      let siteParamIndex = 0;
      if (req.user.role === 'admin') {
        siteFilter = ` AND e.site = $${queryParams.length + 1}`;
        queryParams.push(req.user.site);
        siteParamIndex = queryParams.length;
      }
      
      switch (reportType) {
        case 'event_summary':
          query = `
            SELECT 
              e.title,
              e.date,
              e.participants,
              e.category,
              e.status,
              e.site,
              e.siteColor,
              e.siteFlag
            FROM events e
            WHERE e.date >= $1 AND e.date <= $2${siteFilter}
          `;
          queryParams = [startDate, endDate, ...(req.user.role === 'admin' ? [req.user.site] : [])];
          break;
          
        case 'participant_summary':
          query = `
            SELECT 
              e.title,
              COUNT(er.id) as participant_count,
              e.maxParticipants,
              e.site,
              e.siteColor,
              e.siteFlag,
              CASE 
                WHEN e.maxParticipants > 0 THEN 
                  ROUND((COUNT(er.id)::DECIMAL / e.maxParticipants) * 100, 2)
                ELSE 0
              END as participation_rate
            FROM events e
            LEFT JOIN event_registrations er ON e.id = er.event_id
            WHERE e.date >= $1 AND e.date <= $2${siteFilter}
            GROUP BY e.id, e.title, e.maxParticipants, e.site, e.siteColor, e.siteFlag
            ORDER BY participant_count DESC
          `;
          queryParams = [startDate, endDate, ...(req.user.role === 'admin' ? [req.user.site] : [])];
          break;
          
        case 'category_analysis':
          query = `
            SELECT 
              e.category,
              e.site,
              e.siteColor,
              e.siteFlag,
              COUNT(*) as event_count,
              AVG(e.participants) as avg_participants,
              SUM(e.participants) as total_participants,
              SUM(e.maxParticipants) as total_capacity,
              CASE 
                WHEN SUM(e.maxParticipants) > 0 THEN 
                  ROUND((SUM(e.participants)::DECIMAL / SUM(e.maxParticipants)) * 100, 2)
                ELSE 0
              END as participation_rate
            FROM events e
            WHERE e.date >= $1 AND e.date <= $2 AND e.category IS NOT NULL${siteFilter}
            GROUP BY e.category, e.site, e.siteColor, e.siteFlag
            ORDER BY event_count DESC
          `;
          queryParams = [startDate, endDate, ...(req.user.role === 'admin' ? [req.user.site] : [])];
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
      // Only allow organizers, admins, and super-admins to export data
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