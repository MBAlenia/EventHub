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
  // Get all notifications for a user
  router.get('/', authenticateToken, async (req, res) => {
    try {
      const getAllNotificationsQuery = 'SELECT * FROM notifications WHERE userId = $1 ORDER BY timestamp DESC';
      const result = await client.query(getAllNotificationsQuery, [req.user.userId]);
      
      res.json(result.rows);
    } catch (err) {
      console.error('Get notifications error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Mark notification as read
  router.put('/:id/read', authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const updateNotificationQuery = 'UPDATE notifications SET read = true WHERE id = $1 AND userId = $2';
      const result = await client.query(updateNotificationQuery, [id, req.user.userId]);
      
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Notification not found' });
      }
      
      res.json({ message: 'Notification marked as read' });
    } catch (err) {
      console.error('Update notification error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  
  // Mark all notifications as read
  router.put('/read-all', authenticateToken, async (req, res) => {
    try {
      const updateAllNotificationsQuery = 'UPDATE notifications SET read = true WHERE userId = $1';
      await client.query(updateAllNotificationsQuery, [req.user.userId]);
      
      res.json({ message: 'All notifications marked as read' });
    } catch (err) {
      console.error('Update all notifications error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Mark notification as unread
  router.put('/:id/unread', authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const updateNotificationQuery = 'UPDATE notifications SET read = false WHERE id = $1 AND userId = $2 RETURNING *';
      const result = await client.query(updateNotificationQuery, [id, req.user.userId]);
      
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Notification not found' });
      }
      
      const updatedNotification = result.rows[0];
      
      res.json({ message: 'Notification marked as unread', notification: updatedNotification });
    } catch (err) {
      console.error('Update notification error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Notification preferences routes
  // Get notification preferences for a user
  router.get('/preferences', authenticateToken, async (req, res) => {
    try {
      const getPreferencesQuery = 'SELECT * FROM notification_preferences WHERE userId = $1';
      const result = await client.query(getPreferencesQuery, [req.user.userId]);
      
      res.json(result.rows);
    } catch (err) {
      console.error('Get notification preferences error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Update notification preferences for a user
  router.put('/preferences/:eventType', authenticateToken, async (req, res) => {
    try {
      const { eventType } = req.params;
      const { emailEnabled, pushEnabled, inAppEnabled } = req.body;
      
      // Check if preference already exists
      const checkPreferenceQuery = 'SELECT * FROM notification_preferences WHERE userId = $1 AND eventType = $2';
      const checkResult = await client.query(checkPreferenceQuery, [req.user.userId, eventType]);
      
      let result;
      if (checkResult.rows.length > 0) {
        // Update existing preference
        const updatePreferenceQuery = `
          UPDATE notification_preferences 
          SET emailEnabled = $1, pushEnabled = $2, inAppEnabled = $3, updatedAt = $4
          WHERE userId = $5 AND eventType = $6
          RETURNING *
        `;
        result = await client.query(updatePreferenceQuery, [
          emailEnabled !== undefined ? emailEnabled : checkResult.rows[0].emailenabled,
          pushEnabled !== undefined ? pushEnabled : checkResult.rows[0].pushenabled,
          inAppEnabled !== undefined ? inAppEnabled : checkResult.rows[0].inappenabled,
          new Date(),
          req.user.userId,
          eventType
        ]);
      } else {
        // Create new preference
        const insertPreferenceQuery = `
          INSERT INTO notification_preferences (userId, eventType, emailEnabled, pushEnabled, inAppEnabled)
          VALUES ($1, $2, $3, $4, $5)
          RETURNING *
        `;
        result = await client.query(insertPreferenceQuery, [
          req.user.userId,
          eventType,
          emailEnabled !== undefined ? emailEnabled : true,
          pushEnabled !== undefined ? pushEnabled : true,
          inAppEnabled !== undefined ? inAppEnabled : true
        ]);
      }
      
      res.json(result.rows[0]);
    } catch (err) {
      console.error('Update notification preferences error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  
  // Create a new notification
  router.post('/', authenticateToken, async (req, res) => {
    try {
      const { userId, title, message, type } = req.body;
      
      // Only allow users to create notifications for themselves (or admins/super-admins)
      if (userId !== req.user.userId && req.user.role !== 'admin' && req.user.role !== 'super-admin') {
        return res.status(403).json({ error: 'Forbidden: Cannot create notification for another user' });
      }
      
      const insertNotificationQuery = `
        INSERT INTO notifications (userId, title, message, type, timestamp)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `;
      
      const timestamp = new Date().toISOString();
      const result = await client.query(insertNotificationQuery, [
        userId,
        title,
        message,
        type || 'info',
        timestamp
      ]);
      
      const newNotification = result.rows[0];
      
      res.status(201).json(newNotification);
    } catch (err) {
      console.error('Create notification error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
};

module.exports = { 
  router, 
  setDependencies
};