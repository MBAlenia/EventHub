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
  // Get all proposals with optional filtering
  router.get('/', async (req, res) => {
    try {
      const { search, category, startDate, endDate } = req.query;
      
      // Base query
      let query = 'SELECT * FROM proposals';
      const values = [];
      let conditions = [];
      
      // Add search filter
      if (search) {
        const searchValue = `%${search}%`;
        const searchIndex = values.length + 1;
        conditions.push(`(title ILIKE $${searchIndex} OR description ILIKE $${searchIndex})`);
        values.push(searchValue);
      }
      
      // Add WHERE clause if there are conditions
      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }
      
      const result = await client.query(query, values);
      
      res.json(result.rows);
    } catch (err) {
      console.error('Get proposals error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Create a new proposal
  router.post('/', authenticateToken, async (req, res) => {
    try {
      const {
        title, description, justification, estimatedBudget, proposedDates,
        targetParticipants, suggestedVendors, attachments,
        anonymous, private: isPrivate
      } = req.body;
      
      // Get user information from the authenticated token
      const getUserQuery = 'SELECT name FROM users WHERE id = $1';
      const userResult = await client.query(getUserQuery, [req.user.userId]);
      
      if (userResult.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      const submittedBy = userResult.rows[0].name;
      
      const insertProposalQuery = `
        INSERT INTO proposals (
          title, description, justification, estimatedBudget, proposedDates,
          targetParticipants, suggestedVendors, attachments, submittedBy,
          anonymous, private
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *
      `;
      
      // Convert boolean values to integers for PostgreSQL compatibility
      const anonymousValue = anonymous ? 1 : 0;
      const privateValue = isPrivate ? 1 : 0;
      
      // Handle numeric fields - convert empty strings to null and parse values properly
      let estimatedBudgetValue = estimatedBudget === '' || estimatedBudget === undefined || estimatedBudget === null ? null : parseFloat(estimatedBudget);
      if (isNaN(estimatedBudgetValue)) estimatedBudgetValue = null;
      
      let targetParticipantsValue = targetParticipants === '' || targetParticipants === undefined || targetParticipants === null ? null : parseInt(targetParticipants);
      if (isNaN(targetParticipantsValue)) targetParticipantsValue = null;
      
      const values = [
        title, description, justification, estimatedBudgetValue, proposedDates,
        targetParticipantsValue, suggestedVendors, attachments, submittedBy,
        anonymousValue, privateValue
      ];
      
      const result = await client.query(insertProposalQuery, values);
      
      // Send notification to organizers and admins about new proposal
      const newProposal = result.rows[0];
      const getUsersQuery = "SELECT id FROM users WHERE role IN ('organizer', 'admin')";
      const usersResult = await client.query(getUsersQuery);
      
      const notificationPromises = usersResult.rows.map(user => {
        const insertNotificationQuery = `
          INSERT INTO notifications (userId, title, message, type, read, timestamp)
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING *
        `;
        
        const notificationValues = [
          user.id,
          'Nouvelle proposition',
          `Une nouvelle proposition a été soumise : ${newProposal.title}`,
          'info',
          0, // unread
          new Date().toISOString()
        ];
        
        return client.query(insertNotificationQuery, notificationValues)
          .then(notificationResult => {
            // In a real implementation, you would send real-time notifications here
            return notificationResult.rows[0];
          });
      });
      
      // Wait for all notifications to be sent
      await Promise.all(notificationPromises);
      
      res.status(201).json(newProposal);
    } catch (err) {
      console.error('Create proposal error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Update a proposal
  router.put('/:id', authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const {
        title, description, justification, estimatedBudget, proposedDates,
        targetParticipants, suggestedVendors, attachments, anonymous, private: isPrivate
      } = req.body;
      
      // First, check if the proposal exists and get the current data
      const getProposalQuery = 'SELECT * FROM proposals WHERE id = $1';
      const getProposalResult = await client.query(getProposalQuery, [id]);
      
      if (getProposalResult.rows.length === 0) {
        return res.status(404).json({ error: 'Proposal not found' });
      }
      
      const currentProposal = getProposalResult.rows[0];
      
      // Get the name of the authenticated user
      const getUserQuery = 'SELECT name FROM users WHERE id = $1';
      const userResult = await client.query(getUserQuery, [req.user.userId]);
      
      if (userResult.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      const userName = userResult.rows[0].name;
      
      // Check if the user is the owner of the proposal or an admin
      if (currentProposal.submittedby !== userName && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      // Update the proposal
      const updateProposalQuery = `
        UPDATE proposals SET
          title = $1, description = $2, justification = $3, estimatedBudget = $4,
          proposedDates = $5, targetParticipants = $6, suggestedVendors = $7,
          attachments = $8, anonymous = $9, private = $10, updatedat = $11
        WHERE id = $12
        RETURNING *
      `;
      
      // Convert boolean values to integers for PostgreSQL compatibility
      const anonymousValue = anonymous !== undefined ? (anonymous ? 1 : 0) : currentProposal.anonymous;
      const privateValue = isPrivate !== undefined ? (isPrivate ? 1 : 0) : currentProposal.private;
      
      // Handle numeric fields - convert empty strings to null and parse values properly
      let estimatedBudgetValue = estimatedBudget !== undefined ? 
        (estimatedBudget === '' || estimatedBudget === null ? null : estimatedBudget) : 
        currentProposal.estimatedbudget;
      if (estimatedBudgetValue !== null) {
        estimatedBudgetValue = parseFloat(estimatedBudgetValue);
        if (isNaN(estimatedBudgetValue)) estimatedBudgetValue = null;
      }
        
      let targetParticipantsValue = targetParticipants !== undefined ? 
        (targetParticipants === '' || targetParticipants === null ? null : targetParticipants) : 
        currentProposal.targetparticipants;
      if (targetParticipantsValue !== null) {
        targetParticipantsValue = parseInt(targetParticipantsValue);
        if (isNaN(targetParticipantsValue)) targetParticipantsValue = null;
      }

      const values = [
        title || currentProposal.title,
        description || currentProposal.description,
        justification || currentProposal.justification,
        estimatedBudgetValue,
        proposedDates || currentProposal.proposeddates,
        targetParticipantsValue,
        suggestedVendors || currentProposal.suggestedvendors,
        attachments || currentProposal.attachments,
        anonymousValue,
        privateValue,
        new Date(),
        id
      ];
      
      const result = await client.query(updateProposalQuery, values);
      
      res.json(result.rows[0]);
    } catch (err) {
      console.error('Update proposal error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Delete a proposal
  router.delete('/:id', authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      
      // First, check if the proposal exists
      const getProposalQuery = 'SELECT * FROM proposals WHERE id = $1';
      const getProposalResult = await client.query(getProposalQuery, [id]);
      
      if (getProposalResult.rows.length === 0) {
        return res.status(404).json({ error: 'Proposal not found' });
      }
      
      const currentProposal = getProposalResult.rows[0];
      
      // Get the name of the authenticated user
      const getUserQuery = 'SELECT name FROM users WHERE id = $1';
      const userResult = await client.query(getUserQuery, [req.user.userId]);
      
      if (userResult.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      const userName = userResult.rows[0].name;
      
      // Check if the user is the owner of the proposal or an admin
      if (currentProposal.submittedby !== userName && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      // Delete the proposal
      const deleteProposalQuery = 'DELETE FROM proposals WHERE id = $1';
      await client.query(deleteProposalQuery, [id]);
      
      res.json({ message: 'Proposal deleted successfully' });
    } catch (err) {
      console.error('Delete proposal error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
};

module.exports = { 
  router, 
  setDependencies
};