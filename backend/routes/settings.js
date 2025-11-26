const express = require('express');
const router = express.Router();

// Placeholder for database client
let client = null;
let authenticateToken = null;

// Middleware arrays that can be updated after dependencies are set
const authMiddlewareArray = [];
const adminMiddlewareArray = [];

// Set dependencies
const setDependencies = (dbClient, authMiddleware, adminMiddleware) => {
  client = dbClient;
  authenticateToken = authMiddleware;
  authorizeAdmin = adminMiddleware;
  
  // Update middleware arrays
  authMiddlewareArray.length = 0; // Clear array
  authMiddlewareArray.push(authMiddleware);
  
  adminMiddlewareArray.length = 0; // Clear array
  adminMiddlewareArray.push(getAdminMiddleware());
};

// Middleware to authorize admin users
function defaultAuthorizeAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

// Helper function to get the proper admin authorization middleware
function getAdminMiddleware() {
  return authorizeAdmin || defaultAuthorizeAdmin;
}

// Get system settings
router.get('/system', authMiddlewareArray, adminMiddlewareArray, async (req, res) => {
  try {
    const result = await client.query('SELECT * FROM settings WHERE id = 1');
    if (result.rows.length > 0) {
      res.json(result.rows[0]);
    } else {
      // Return default settings if none exist
      res.json({
        appName: 'EventHub',
        contactEmail: 'admin@eventhub.com',
        timezone: 'Europe/Paris',
        proposalsTabEnabled: true
      });
    }
  } catch (err) {
    console.error('Error fetching system settings:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update system settings
router.put('/system', authMiddlewareArray, adminMiddlewareArray, async (req, res) => {
  try {
    const { appName, contactEmail, timezone, proposalsTabEnabled } = req.body;
    
    // Check if settings exist
    const checkResult = await client.query('SELECT id FROM settings WHERE id = 1');
    
    let result;
    if (checkResult.rows.length > 0) {
      // Update existing settings
      const updateQuery = `
        UPDATE settings 
        SET app_name = $1, contact_email = $2, timezone = $3, proposals_tab_enabled = $4, updated_at = CURRENT_TIMESTAMP
        WHERE id = 1
        RETURNING *
      `;
      result = await client.query(updateQuery, [appName, contactEmail, timezone, proposalsTabEnabled]);
    } else {
      // Insert new settings
      const insertQuery = `
        INSERT INTO settings (id, app_name, contact_email, timezone, proposals_tab_enabled, created_at, updated_at)
        VALUES (1, $1, $2, $3, $4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        RETURNING *
      `;
      result = await client.query(insertQuery, [appName, contactEmail, timezone, proposalsTabEnabled]);
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating system settings:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Export all application data
router.get('/export', authMiddlewareArray, adminMiddlewareArray, async (req, res) => {
  try {
    // Create a data export object
    const exportData = {
      timestamp: new Date().toISOString(),
      version: '2.3.0',
      users: [],
      events: [],
      proposals: [],
      notifications: [],
      settings: {}
    };

    // Export users
    const usersResult = await client.query('SELECT * FROM users');
    exportData.users = usersResult.rows;

    // Export events
    const eventsResult = await client.query('SELECT * FROM events');
    exportData.events = eventsResult.rows;

    // Export proposals
    const proposalsResult = await client.query('SELECT * FROM proposals');
    exportData.proposals = proposalsResult.rows;

    // Export notifications
    const notificationsResult = await client.query('SELECT * FROM notifications');
    exportData.notifications = notificationsResult.rows;

    // Export settings
    const settingsResult = await client.query('SELECT * FROM settings WHERE id = 1');
    if (settingsResult.rows.length > 0) {
      exportData.settings = settingsResult.rows[0];
    }

    // Set headers for file download
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="eventhub-export.json"');
    
    // Send the export data
    res.json(exportData);
  } catch (err) {
    console.error('Error exporting data:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get system statistics
router.get('/stats', authMiddlewareArray, adminMiddlewareArray, async (req, res) => {
  try {
    // Check if client is properly initialized
    if (!client) {
      console.error('Database client not initialized');
      return res.status(500).json({ error: 'Database connection not available' });
    }
    
    // Get user statistics
    const userStats = await client.query(`
      SELECT 
        COUNT(*) as total_users,
        COUNT(CASE WHEN role = 'admin' THEN 1 END) as admin_count,
        COUNT(CASE WHEN role = 'organizer' THEN 1 END) as organizer_count,
        COUNT(CASE WHEN role = 'member' THEN 1 END) as member_count,
        COUNT(CASE WHEN joindate >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as new_users_30_days
      FROM users
    `);
      
    // Get event statistics
    const eventStats = await client.query(`
      SELECT 
        COUNT(*) as total_events,
        COUNT(CASE WHEN status = 'confirmed' THEN 1 END) as confirmed_events,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_events,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_events,
        COUNT(CASE WHEN date >= CURRENT_DATE THEN 1 END) as upcoming_events,
        COALESCE(SUM(participants), 0) as total_participants
      FROM events
    `);
      
    // Get proposal statistics
    const proposalStats = await client.query(`
      SELECT 
        COUNT(*) as total_proposals,
        COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved_proposals,
        COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_proposals,
        COUNT(CASE WHEN status = 'voting' THEN 1 END) as voting_proposals
      FROM proposals
    `);
      
    // Get system health
    const systemHealth = await client.query(`
      SELECT 
        COUNT(*) as total_notifications,
        COUNT(CASE WHEN read = 0 THEN 1 END) as unread_notifications
      FROM notifications
    `);
      
    res.json({
      users: userStats.rows[0] || {
        total_users: 0,
        admin_count: 0,
        organizer_count: 0,
        member_count: 0,
        new_users_30_days: 0
      },
      events: eventStats.rows[0] || {
        total_events: 0,
        confirmed_events: 0,
        completed_events: 0,
        cancelled_events: 0,
        upcoming_events: 0,
        total_participants: 0
      },
      proposals: proposalStats.rows[0] || {
        total_proposals: 0,
        approved_proposals: 0,
        rejected_proposals: 0,
        voting_proposals: 0
      },
      system: systemHealth.rows[0] || {
        total_notifications: 0,
        unread_notifications: 0
      }
    });
  } catch (err) {
    console.error('Error fetching system stats:', err.message);
    console.error('Stack trace:', err.stack);
    res.status(500).json({ error: 'Internal server error' });
  }
});
  
// Import application data
router.post('/import', authMiddlewareArray, adminMiddlewareArray, async (req, res) => {
  try {
    const { data } = req.body;
    
    if (!data) {
      return res.status(400).json({ error: 'No data provided for import' });
    }
    
    // Import users
    if (data.users && Array.isArray(data.users)) {
      for (const user of data.users) {
        // Skip if user already exists
        const checkUser = await client.query('SELECT id FROM users WHERE email = $1', [user.email]);
        if (checkUser.rows.length === 0) {
          const insertUserQuery = `
            INSERT INTO users (
              name, email, password, role, department, position, phone, joindate, location,
              interests, budgetpreference, availability, dietaryrestrictions, mobility,
              profilevisibility, contactsharing, participationhistory, twofactorenabled, sociallogins,
              createdat, updatedat
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
          `;
          
          const values = [
            user.name, user.email, user.password, user.role, user.department, user.position,
            user.phone, user.joindate, user.location, user.interests, user.budgetpreference,
            user.availability, user.dietaryrestrictions, user.mobility, user.profilevisibility,
            user.contactsharing, user.participationhistory, user.twofactorenabled, user.sociallogins,
            user.createdat, user.updatedat
          ];
          
          await client.query(insertUserQuery, values);
        }
      }
    }
    
    // Import events
    if (data.events && Array.isArray(data.events)) {
      for (const event of data.events) {
        // Skip if event already exists
        const checkEvent = await client.query('SELECT id FROM events WHERE title = $1 AND date = $2', [event.title, event.date]);
        if (checkEvent.rows.length === 0) {
          const insertEventQuery = `
            INSERT INTO events (
              title, description, date, time, enddate, endtime, location, organizer, participants,
              maxparticipants, minparticipants, budget, status, votes, category, image,
              registrationdeadline, waitlistenabled, allowplusones, departmentrestriction,
              prerequisites, difficulty, dresscode, transportprovided, accommodationprovided,
              mealsincluded, insuranceprovided, contactemergency, priceperparticipant,
              depositrequired, paymentmethods, cancellationpolicy, additionalfees, eventtype,
              recurrencepattern, externalpartners, createdat, updatedat, createdby, approvedby, approvedat
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41)
          `;
          
          const values = [
            event.title, event.description, event.date, event.time, event.enddate, event.endtime,
            event.location, event.organizer, event.participants, event.maxparticipants, event.minparticipants,
            event.budget, event.status, event.votes, event.category, event.image, event.registrationdeadline,
            event.waitlistenabled, event.allowplusones, event.departmentrestriction, event.prerequisites,
            event.difficulty, event.dresscode, event.transportprovided, event.accommodationprovided,
            event.mealsincluded, event.insuranceprovided, event.contactemergency, event.priceperparticipant,
            event.depositrequired, event.paymentmethods, event.cancellationpolicy, event.additionalfees,
            event.eventtype, event.recurrencepattern, event.externalpartners, event.createdat,
            event.updatedat, event.createdby, event.approvedby, event.approvedat
          ];
          
          await client.query(insertEventQuery, values);
        }
      }
    }
    
    // Import proposals
    if (data.proposals && Array.isArray(data.proposals)) {
      for (const proposal of data.proposals) {
        // Skip if proposal already exists
        const checkProposal = await client.query('SELECT id FROM proposals WHERE title = $1 AND submittedby = $2', [proposal.title, proposal.submittedby]);
        if (checkProposal.rows.length === 0) {
          const insertProposalQuery = `
            INSERT INTO proposals (
              title, description, justification, estimatedbudget, proposeddates, targetparticipants,
              suggestedvendors, attachments, submittedby, submittedat, anonymous, private,
              votescount, status, createdat, updatedat
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
          `;
          
          const values = [
            proposal.title, proposal.description, proposal.justification, proposal.estimatedbudget,
            proposal.proposeddates, proposal.targetparticipants, proposal.suggestedvendors,
            proposal.attachments, proposal.submittedby, proposal.submittedat, proposal.anonymous,
            proposal.private, proposal.votescount, proposal.status, proposal.createdat, proposal.updatedat
          ];
          
          await client.query(insertProposalQuery, values);
        }
      }
    }
    
    // Import notifications
    if (data.notifications && Array.isArray(data.notifications)) {
      for (const notification of data.notifications) {
        // Skip if notification already exists
        const checkNotification = await client.query('SELECT id FROM notifications WHERE userid = $1 AND title = $2', [notification.userid, notification.title]);
        if (checkNotification.rows.length === 0) {
          const insertNotificationQuery = `
            INSERT INTO notifications (
              userid, title, message, type, read, timestamp
            ) VALUES ($1, $2, $3, $4, $5, $6)
          `;
          
          const values = [
            notification.userid, notification.title, notification.message, notification.type,
            notification.read, notification.timestamp
          ];
          
          await client.query(insertNotificationQuery, values);
        }
      }
    }
    
    // Import settings
    if (data.settings && Object.keys(data.settings).length > 0) {
      const settings = data.settings;
      const checkSettings = await client.query('SELECT id FROM settings WHERE id = 1');
      
      if (checkSettings.rows.length > 0) {
        const updateSettingsQuery = `
          UPDATE settings 
          SET app_name = $1, contact_email = $2, timezone = $3, proposals_tab_enabled = $4, updated_at = CURRENT_TIMESTAMP
          WHERE id = 1
        `;
        await client.query(updateSettingsQuery, [
          settings.app_name, settings.contact_email, settings.timezone, settings.proposals_tab_enabled
        ]);
      } else {
        const insertSettingsQuery = `
          INSERT INTO settings (id, app_name, contact_email, timezone, proposals_tab_enabled, created_at, updated_at)
          VALUES (1, $1, $2, $3, $4, $5, $6)
        `;
        await client.query(insertSettingsQuery, [
          settings.app_name, settings.contact_email, settings.timezone, 
          settings.proposals_tab_enabled, settings.created_at, settings.updated_at
        ]);
      }
    }
    
    res.json({ message: 'Data imported successfully' });
  } catch (err) {
    console.error('Error importing data:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = { router, setDependencies };