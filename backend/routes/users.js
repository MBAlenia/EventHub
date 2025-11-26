const express = require('express');
const bcrypt = require('bcrypt');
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
  // Get all users (admin only)
  router.get('/', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
      const getAllUsersQuery = 'SELECT id, name, email, role, department, position, phone, joinDate, location, interests, budgetPreference, availability, dietaryRestrictions, mobility, profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins, language, lastActivity, status, createdAt, updatedAt FROM users';
      const result = await client.query(getAllUsersQuery);
      
      res.json(result.rows);
    } catch (err) {
      console.error('Get users error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Create a new user (admin only)
  router.post('/', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
      const { name, email, password, role = 'member', department, position, phone, joinDate, location, interests, budgetPreference, availability, dietaryRestrictions, mobility, profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins, status = 'active' } = req.body;
      
      // Check if user already exists
      const checkUserQuery = 'SELECT * FROM users WHERE email = $1';
      const checkResult = await client.query(checkUserQuery, [email]);
      
      if (checkResult.rows.length > 0) {
        return res.status(400).json({ error: 'User already exists' });
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // Insert new user
      const insertUserQuery = `
        INSERT INTO users (
          name, email, password, role, department, position, phone, joinDate, location,
          interests, budgetPreference, availability, dietaryRestrictions, mobility,
          profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins, language, lastActivity, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)
        RETURNING id, name, email, role, department, position, phone, joinDate, location, interests, budgetPreference, availability, dietaryRestrictions, mobility, profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins, language, lastActivity, status, createdAt, updatedAt
      `;
      
      // Convert boolean values to integers for PostgreSQL compatibility
      const contactSharingValue = contactSharing !== undefined ? (contactSharing ? 1 : 0) : 0;
      const participationHistoryValue = participationHistory !== undefined ? (participationHistory ? 1 : 0) : 0;
      const twoFactorEnabledValue = twoFactorEnabled !== undefined ? (twoFactorEnabled ? 1 : 0) : 0;
      
      // Handle numeric fields - convert empty strings to null and parse integers
      let budgetPreferenceValue = null;
      if (budgetPreference !== undefined && budgetPreference !== null && budgetPreference !== '') {
        const parsedValue = parseInt(budgetPreference, 10);
        if (!isNaN(parsedValue)) {
          budgetPreferenceValue = parsedValue;
        }
      }
      
      // Handle joinDate, converting empty strings to null for proper database handling
      let joinDateValue = null;
      if (joinDate !== undefined && joinDate !== null && joinDate !== '') {
        joinDateValue = joinDate;
      }
      
      const values = [
        name, email, hashedPassword, role, department, position, phone, joinDateValue, location,
        JSON.stringify(interests), budgetPreferenceValue, JSON.stringify(availability),
        JSON.stringify(dietaryRestrictions), JSON.stringify(mobility), profileVisibility,
        contactSharingValue, participationHistoryValue, twoFactorEnabledValue,
        JSON.stringify(socialLogins), 'en', new Date(), status
      ];
      
      const result = await client.query(insertUserQuery, values);
      
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error('Create user error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Update a user (admin only)
  router.put('/:id', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { name, email, password, role, department, position, phone, joinDate, location, interests, budgetPreference, availability, dietaryRestrictions, mobility, profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins, lastActivity, status } = req.body;
    
      // Check if user exists
      const checkUserQuery = 'SELECT * FROM users WHERE id = $1';
      const checkResult = await client.query(checkUserQuery, [id]);
    
      if (checkResult.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
    
      let hashedPassword = checkResult.rows[0].password;
      if (password) {
        hashedPassword = await bcrypt.hash(password, 10);
      }
    
      const updateUserQuery = `
        UPDATE users SET
          name = $1, email = $2, password = $3, role = $4, department = $5, position = $6, phone = $7,
          joindate = $8, location = $9, interests = $10, budgetpreference = $11,
          availability = $12, dietaryrestrictions = $13, mobility = $14,
          profilevisibility = $15, contactsharing = $16, participationhistory = $17,
          twofactorenabled = $18, sociallogins = $19, language = $20, lastactivity = $21, status = $22, updatedat = $23
        WHERE id = $24
        RETURNING *
      `;
    
      // Convert boolean values to integers for PostgreSQL compatibility
      const contactSharingValue = contactSharing !== undefined ? (contactSharing ? 1 : 0) : checkResult.rows[0].contactsharing;
      const participationHistoryValue = participationHistory !== undefined ? (participationHistory ? 1 : 0) : checkResult.rows[0].participationhistory;
      const twoFactorEnabledValue = twoFactorEnabled !== undefined ? (twoFactorEnabled ? 1 : 0) : checkResult.rows[0].twofactorenabled;
    
      // Handle numeric fields - convert empty strings to null and parse integers
      let budgetPreferenceValue = budgetPreference !== undefined ? 
        (budgetPreference === '' || budgetPreference === null ? null : budgetPreference) : 
        checkResult.rows[0].budgetpreference;
      
      // Convert budgetPreference to integer if it's not null
      if (budgetPreferenceValue !== null && budgetPreferenceValue !== '') {
        const parsedValue = parseInt(budgetPreferenceValue, 10);
        if (!isNaN(parsedValue)) {
          budgetPreferenceValue = parsedValue;
        } else {
          budgetPreferenceValue = null;
        }
      } else {
        budgetPreferenceValue = null;
      }
      
      // Handle joinDate, converting empty strings to null for proper database handling
      let joinDateValue = joinDate !== undefined ? 
        (joinDate === '' || joinDate === null ? null : joinDate) : 
        checkResult.rows[0].joindate;

    const values = [
      name || checkResult.rows[0].name,
      email || checkResult.rows[0].email,
      hashedPassword,
      role || checkResult.rows[0].role,
      department || checkResult.rows[0].department,
      position || checkResult.rows[0].position,
      phone || checkResult.rows[0].phone,
      joinDateValue,
      location || checkResult.rows[0].location,
      JSON.stringify(interests) || checkResult.rows[0].interests,
      budgetPreferenceValue,
      JSON.stringify(availability) || checkResult.rows[0].availability,
      JSON.stringify(dietaryRestrictions) || checkResult.rows[0].dietaryrestrictions,
      JSON.stringify(mobility) || checkResult.rows[0].mobility,
      profileVisibility || checkResult.rows[0].profilevisibility,
      contactSharingValue,
      participationHistoryValue,
      twoFactorEnabledValue,
      JSON.stringify(socialLogins) || checkResult.rows[0].sociallogins,
      checkResult.rows[0].language || 'en',
      lastActivity || checkResult.rows[0].lastactivity || new Date(),
      status || checkResult.rows[0].status || 'active',
      new Date(),
      id
    ];
    
    const result = await client.query(updateUserQuery, values);
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

  // Delete a user (admin only)
  router.delete('/:id', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if user exists
      const checkUserQuery = 'SELECT * FROM users WHERE id = $1';
      const checkResult = await client.query(checkUserQuery, [id]);
      
      if (checkResult.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      // Delete user
      const deleteUserQuery = 'DELETE FROM users WHERE id = $1';
      await client.query(deleteUserQuery, [id]);
      
      res.json({ message: 'User deleted successfully' });
    } catch (err) {
      console.error('Delete user error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
};

module.exports = { 
  router, 
  setDependencies
};