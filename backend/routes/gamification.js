const express = require('express');
const router = express.Router();

// We'll pass the database client and authenticateToken middleware as parameters
let client;
let authenticateToken;
let authorizeAdmin;

const setDependencies = (dbClient, authMiddleware, adminMiddleware) => {
  client = dbClient;
  authenticateToken = authMiddleware;
  authorizeAdmin = adminMiddleware;
  
  // Define routes after dependencies are set
  defineRoutes();
};

// Function to define routes after dependencies are set
const defineRoutes = () => {
  // Get leaderboard (must be defined before :userId routes to avoid conflicts)
  router.get('/leaderboard', async (req, res) => {
    try {
      const getLeaderboardQuery = `
        SELECT u.id, u.name, u.email, g.points, g.level
        FROM users u
        LEFT JOIN gamification g ON u.id = g.user_id
        ORDER BY g.points DESC NULLS LAST
        LIMIT 10
      `;
      
      const leaderboardResult = await client.query(getLeaderboardQuery);
      
      // Format the results to handle users without gamification data
      const leaderboard = leaderboardResult.rows.map(row => ({
        id: row.id,
        name: row.name,
        email: row.email,
        points: row.points || 0,
        level: row.level || 1
      }));
      
      res.json(leaderboard);
    } catch (err) {
      console.error('Get leaderboard error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Add gamification points to a user
  router.post('/:userId/points', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      const { points, reason } = req.body;
      
      // Check if user exists
      const checkUserQuery = 'SELECT * FROM users WHERE id = $1';
      const checkResult = await client.query(checkUserQuery, [userId]);
      
      if (checkResult.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      // Check if user has a gamification record
      let gamificationResult = await client.query('SELECT * FROM gamification WHERE user_id = $1', [userId]);
      
      if (gamificationResult.rows.length === 0) {
        // Create gamification record for user
        const insertGamificationQuery = `
          INSERT INTO gamification (user_id, points, level, badges)
          VALUES ($1, $2, $3, $4)
          RETURNING *
        `;
        
        gamificationResult = await client.query(insertGamificationQuery, [userId, points, 1, '[]']);
      } else {
        // Update existing gamification record
        const updateGamificationQuery = `
          UPDATE gamification 
          SET points = points + $1, lastUpdated = $2
          WHERE user_id = $3
          RETURNING *
        `;
        
        gamificationResult = await client.query(updateGamificationQuery, [points, new Date(), userId]);
      }
      
      // Send notification to user about points update
      const insertNotificationQuery = `
        INSERT INTO notifications (userId, title, message, type, read, timestamp)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `;
      
      const notificationValues = [
        userId,
        points > 0 ? 'Points gagnés !' : 'Points perdus',
        `Vous avez ${points > 0 ? 'gagné' : 'perdu'} ${Math.abs(points)} points${reason ? ` pour : ${reason}` : ''}`,
        'info',
        0, // unread
        new Date().toISOString()
      ];
      
      await client.query(insertNotificationQuery, notificationValues);
      
      res.json({
        message: `Points ${points > 0 ? 'added' : 'deducted'} successfully`,
        gamification: gamificationResult.rows[0]
      });
    } catch (err) {
      console.error('Add gamification points error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Get user gamification data
  router.get('/:userId', authenticateToken, async (req, res) => {
    try {
      const { userId } = req.params;
      
      // Check if user exists
      const checkUserQuery = 'SELECT * FROM users WHERE id = $1';
      const checkResult = await client.query(checkUserQuery, [userId]);
      
      if (checkResult.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      // Get user gamification data
      const getGamificationQuery = 'SELECT * FROM gamification WHERE user_id = $1';
      const gamificationResult = await client.query(getGamificationQuery, [userId]);
      
      if (gamificationResult.rows.length === 0) {
        // Return default gamification data
        return res.json({
          user_id: userId,
          points: 0,
          level: 1,
          badges: [],
          lastUpdated: new Date().toISOString()
        });
      }
      
      res.json(gamificationResult.rows[0]);
    } catch (err) {
      console.error('Get gamification data error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
};

module.exports = { 
  router, 
  setDependencies
};