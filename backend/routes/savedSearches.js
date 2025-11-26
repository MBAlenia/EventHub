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
  // Get all saved searches for a user
  router.get('/', authenticateToken, async (req, res) => {
    try {
      const getAllSavedSearchesQuery = 'SELECT * FROM saved_searches WHERE user_id = $1 ORDER BY created_at DESC';
      const result = await client.query(getAllSavedSearchesQuery, [req.user.userId]);
      
      res.json(result.rows);
    } catch (err) {
      console.error('Get saved searches error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Create a new saved search
  router.post('/', authenticateToken, async (req, res) => {
    try {
      const { name, searchParams } = req.body;
      
      const insertSavedSearchQuery = `
        INSERT INTO saved_searches (user_id, name, search_params)
        VALUES ($1, $2, $3)
        RETURNING *
      `;
      
      const result = await client.query(insertSavedSearchQuery, [
        req.user.userId,
        name,
        JSON.stringify(searchParams)
      ]);
      
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error('Create saved search error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Update a saved search
  router.put('/:id', authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const { name, searchParams } = req.body;
      
      // Check if the saved search belongs to the user
      const checkOwnershipQuery = 'SELECT * FROM saved_searches WHERE id = $1 AND user_id = $2';
      const checkResult = await client.query(checkOwnershipQuery, [id, req.user.userId]);
      
      if (checkResult.rows.length === 0) {
        return res.status(404).json({ error: 'Saved search not found or access denied' });
      }
      
      const updateSavedSearchQuery = `
        UPDATE saved_searches 
        SET name = $1, search_params = $2, updated_at = $3
        WHERE id = $4
        RETURNING *
      `;
      
      const result = await client.query(updateSavedSearchQuery, [
        name,
        JSON.stringify(searchParams),
        new Date(),
        id
      ]);
      
      res.json(result.rows[0]);
    } catch (err) {
      console.error('Update saved search error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Delete a saved search
  router.delete('/:id', authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if the saved search belongs to the user
      const checkOwnershipQuery = 'SELECT * FROM saved_searches WHERE id = $1 AND user_id = $2';
      const checkResult = await client.query(checkOwnershipQuery, [id, req.user.userId]);
      
      if (checkResult.rows.length === 0) {
        return res.status(404).json({ error: 'Saved search not found or access denied' });
      }
      
      const deleteSavedSearchQuery = 'DELETE FROM saved_searches WHERE id = $1';
      await client.query(deleteSavedSearchQuery, [id]);
      
      res.json({ message: 'Saved search deleted successfully' });
    } catch (err) {
      console.error('Delete saved search error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Apply a saved search
  router.post('/:id/apply', authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      
      // Get the saved search
      const getSavedSearchQuery = 'SELECT * FROM saved_searches WHERE id = $1 AND user_id = $2';
      const result = await client.query(getSavedSearchQuery, [id, req.user.userId]);
      
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Saved search not found or access denied' });
      }
      
      const savedSearch = result.rows[0];
      
      res.json({
        message: 'Saved search applied successfully',
        searchParams: savedSearch.search_params
      });
    } catch (err) {
      console.error('Apply saved search error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
};

module.exports = { 
  router, 
  setDependencies
};