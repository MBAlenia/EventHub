const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Client } = require('pg');

const router = express.Router();
// SECRET_KEY will be passed from server.js
let SECRET_KEY = process.env.SECRET_KEY || process.env.JWT_SECRET_PROD || 'eventhub_secret_key';

// Function to set the SECRET_KEY from server.js
const setSecretKey = (secretKey) => {
  SECRET_KEY = secretKey;
  console.log('SECRET_KEY set to:', SECRET_KEY);
};

// We'll pass the database client as a parameter when using this router
let client;

const setDatabaseClient = (dbClient) => {
  client = dbClient;
};

// Windows SSO authentication endpoint
router.post('/sso-login', async (req, res) => {
  try {
    // In a real implementation, you would validate the SSO token here
    // This is a placeholder implementation that demonstrates the structure
    
    const { ssoToken, userEmail } = req.body;
    
    // Validate the SSO token (this would be specific to your SSO provider)
    // For example, with Azure AD, you might validate a JWT token
    // For Active Directory, you might validate against LDAP
    
    // For demonstration purposes, we'll simulate validation
    if (!ssoToken || !userEmail) {
      return res.status(400).json({ error: 'SSO token and user email are required' });
    }
    
    // Find or create user based on email
    let findUserQuery = 'SELECT * FROM users WHERE email = $1';
    let result = await client.query(findUserQuery, [userEmail]);
    
    let user;
    if (result.rows.length === 0) {
      // User doesn't exist, create a new one
      // In a real implementation, you might want to validate the user against your directory first
      const insertUserQuery = `
        INSERT INTO users (name, email, password, role, department, position, language)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id, name, email, role, department, position, language
      `;
      
      // Extract name from email for initial setup
      const name = userEmail.split('@')[0].replace('.', ' ');
      const defaultPassword = await bcrypt.hash('default_password_' + Date.now(), 10);
      const defaultRole = 'member';
      const defaultDepartment = 'IT';
      const defaultPosition = 'Employee';
      
      const insertResult = await client.query(insertUserQuery, [
        name, userEmail, defaultPassword, defaultRole, defaultDepartment, defaultPosition, 'en'
      ]);
      
      user = insertResult.rows[0];
      
      // Initialize gamification data for new user
      const insertGamificationQuery = `
        INSERT INTO gamification (user_id, points, level, badges)
        VALUES ($1, 0, 1, '[]')
        RETURNING *
      `;
      await client.query(insertGamificationQuery, [user.id]);
    } else {
      // User exists, use existing data
      user = result.rows[0];
    }
    
    // Get user's sites
    const userSitesQuery = 'SELECT site, site_color, site_flag, is_primary FROM user_sites WHERE user_id = $1';
    const sitesResult = await client.query(userSitesQuery, [user.id]);
    const sites = sitesResult.rows;
    
    // Generate JWT token with user sites information
    const token = jwt.sign({ 
      userId: user.id, 
      email: user.email, 
      role: user.role,
      sites: sites.map(s => s.site)
    }, SECRET_KEY, { expiresIn: '24h' });
    
    // Remove password from user object
    const { password: _, ...userWithoutPassword } = user;
    
    res.json({ token, user: { ...userWithoutPassword, sites } });
  } catch (err) {
    console.error('SSO Login error:', err);
    res.status(500).json({ error: 'Internal server error during SSO authentication' });
  }
});

// Register a new user
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role = 'member', site, sites = [] } = req.body;
    
    // Check if user already exists
    const checkUserQuery = 'SELECT * FROM users WHERE email = $1';
    const checkResult = await client.query(checkUserQuery, [email]);
    
    if (checkResult.rows.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Insert new user with site field
    const insertUserQuery = `
      INSERT INTO users (name, email, password, role, site, language)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, name, email, role, site, language
    `;
    const insertResult = await client.query(insertUserQuery, [name, email, hashedPassword, role, site, 'en']);
    const user = insertResult.rows[0];
    
    // Insert user sites if provided
    if (sites && Array.isArray(sites) && sites.length > 0) {
      for (let i = 0; i < sites.length; i++) {
        const site = sites[i];
        // Set default color and flag based on site
        let siteColor = '#000000';
        let siteFlag = '🏳️';
        
        switch (site) {
          case 'France':
            siteColor = '#0055A4';
            siteFlag = '🇫🇷';
            break;
          case 'Spain':
            siteColor = '#AA151B';
            siteFlag = '🇪🇸';
            break;
          case 'Portugal':
            siteColor = '#FF0000';
            siteFlag = '🇵🇹';
            break;
          case 'United Kingdom':
            siteColor = '#00247D';
            siteFlag = '🇬🇧';
            break;
        }
        
        const insertSiteQuery = `
          INSERT INTO user_sites (user_id, site, site_color, site_flag, is_primary)
          VALUES ($1, $2, $3, $4, $5)
        `;
        await client.query(insertSiteQuery, [user.id, site, siteColor, siteFlag, i === 0]);
      }
    }
    
    // Get user's sites
    const userSitesQuery = 'SELECT site, site_color, site_flag, is_primary FROM user_sites WHERE user_id = $1';
    const sitesResult = await client.query(userSitesQuery, [user.id]);
    const userSites = sitesResult.rows;
    
    // Generate JWT token
    const token = jwt.sign({ 
      userId: user.id, 
      email: user.email, 
      role: user.role,
      sites: userSites.map(s => s.site)
    }, SECRET_KEY, { expiresIn: '24h' });
    
    res.status(201).json({ token, user: { ...user, sites: userSites } });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user by email
    const findUserQuery = 'SELECT * FROM users WHERE email = $1';
    const result = await client.query(findUserQuery, [email]);
    
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const user = result.rows[0];
    
    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Get user's sites
    const userSitesQuery = 'SELECT site, site_color, site_flag, is_primary FROM user_sites WHERE user_id = $1';
    const sitesResult = await client.query(userSitesQuery, [user.id]);
    const sites = sitesResult.rows;
    
    // Generate JWT token
    const token = jwt.sign({ 
      userId: user.id, 
      email: user.email, 
      role: user.role,
      sites: sites.map(s => s.site)
    }, SECRET_KEY, { expiresIn: '24h' });
    
    // Remove password from user object
    const { password: _, ...userWithoutPassword } = user;
    
    res.json({ token, user: { ...userWithoutPassword, sites } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get current user
router.get('/user', authenticateToken, async (req, res) => {
  try {
    const findUserQuery = 'SELECT id, name, email, role, department, position, phone, joindate, location, site, interests, budgetpreference, availability, dietaryrestrictions, mobility, profilevisibility, contactsharing, participationhistory, twofactorenabled, sociallogins, language, "lastactivity", "status", createdat, updatedat FROM users WHERE id = $1';
    const result = await client.query(findUserQuery, [req.user.userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Get user's sites
    const userSitesQuery = 'SELECT site, site_color, site_flag, is_primary FROM user_sites WHERE user_id = $1';
    const sitesResult = await client.query(userSitesQuery, [req.user.userId]);
    const sites = sitesResult.rows;
    
    res.json({ ...result.rows[0], sites });
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user profile
router.put('/user', authenticateToken, async (req, res) => {
  try {
    const {
      name, email, department, position, phone, joinDate, location, site,
      interests, budgetPreference, availability, dietaryRestrictions,
      mobility, profileVisibility, contactSharing, participationHistory,
      twoFactorEnabled, socialLogins, language, sites
    } = req.body;
    
    const updateUserQuery = `
      UPDATE users SET
        name = $1, email = $2, department = $3, position = $4, phone = $5,
        joindate = $6, location = $7, site = $8, interests = $9, budgetpreference = $10,
        availability = $11, dietaryrestrictions = $12, mobility = $13,
        profilevisibility = $14, contactsharing = $15, participationhistory = $16,
        twofactorenabled = $17, sociallogins = $18, language = $19, lastactivity = $20, status = $21, updatedat = $22
      WHERE id = $23
      RETURNING *
    `;
    
    // Convert boolean values to integers for PostgreSQL compatibility with proper null handling
    const contactSharingValue = contactSharing !== undefined && contactSharing !== null && contactSharing !== '' ? (contactSharing ? 1 : 0) : null;
    const participationHistoryValue = participationHistory !== undefined && participationHistory !== null && participationHistory !== '' ? (participationHistory ? 1 : 0) : null;
    const twoFactorEnabledValue = twoFactorEnabled !== undefined && twoFactorEnabled !== null && twoFactorEnabled !== '' ? (twoFactorEnabled ? 1 : 0) : null;
    
    // Convert budgetPreference to integer, handling empty strings and null values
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
      name, email, department, position, phone, joinDateValue, location, site,
      JSON.stringify(interests), budgetPreferenceValue, JSON.stringify(availability),
      JSON.stringify(dietaryRestrictions), JSON.stringify(mobility), profileVisibility,
      contactSharingValue, participationHistoryValue, twoFactorEnabledValue,
      JSON.stringify(socialLogins), language || 'en', new Date(), 'active', new Date(), req.user.userId
    ];
    
    const result = await client.query(updateUserQuery, values);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Update user sites if provided
    if (sites && Array.isArray(sites)) {
      // Delete existing sites
      await client.query('DELETE FROM user_sites WHERE user_id = $1', [req.user.userId]);
      
      // Insert new sites
      for (let i = 0; i < sites.length; i++) {
        const site = sites[i];
        // Set default color and flag based on site
        let siteColor = '#000000';
        let siteFlag = '🏳️';
        
        switch (site) {
          case 'France':
            siteColor = '#0055A4';
            siteFlag = '🇫🇷';
            break;
          case 'Spain':
            siteColor = '#AA151B';
            siteFlag = '🇪🇸';
            break;
          case 'Portugal':
            siteColor = '#FF0000';
            siteFlag = '🇵🇹';
            break;
          case 'United Kingdom':
            siteColor = '#00247D';
            siteFlag = '🇬🇧';
            break;
        }
        
        const insertSiteQuery = `
          INSERT INTO user_sites (user_id, site, site_color, site_flag, is_primary)
          VALUES ($1, $2, $3, $4, $5)
        `;
        await client.query(insertSiteQuery, [req.user.userId, site, siteColor, siteFlag, i === 0]);
      }
    }
    
    // Get updated user sites
    const userSitesQuery = 'SELECT site, site_color, site_flag, is_primary FROM user_sites WHERE user_id = $1';
    const sitesResult = await client.query(userSitesQuery, [req.user.userId]);
    const userSites = sitesResult.rows;
    
    res.json({ ...result.rows[0], sites: userSites });
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Change password endpoint
router.put('/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    // Validate input
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long' });
    }
    
    // Find user by ID
    const findUserQuery = 'SELECT * FROM users WHERE id = $1';
    const result = await client.query(findUserQuery, [req.user.userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const user = result.rows[0];
    
    // Check current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }
    
    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    
    // Update password
    const updatePasswordQuery = 'UPDATE users SET password = $1, updatedat = $2 WHERE id = $3';
    await client.query(updatePasswordQuery, [hashedNewPassword, new Date(), req.user.userId]);
    
    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Middleware to authenticate JWT token
function authenticateToken(req, res, next) {
  // Check if client is defined
  if (!client) {
    console.error('Database client is not initialized');
    return res.status(500).json({ error: 'Internal server error - database not available' });
  }
  
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  console.log('Verifying token with SECRET_KEY:', SECRET_KEY);
  jwt.verify(token, SECRET_KEY, async (err, user) => {
    if (err) {
      console.error('Token verification error:', err);
      return res.status(403).json({ error: 'Invalid token' });
    }
    console.log('Token verified successfully, user:', user);
    req.user = user;
    
    // Check if user is active
    try {
      const getUserStatusQuery = 'SELECT "status" FROM users WHERE id = $1';
      const result = await client.query(getUserStatusQuery, [user.userId]);
      
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      const userStatus = result.rows[0].status;
      if (userStatus !== 'active') {
        return res.status(403).json({ error: 'User account is not active' });
      }
      
      // Update last activity timestamp
      const updateLastActivityQuery = 'UPDATE users SET "lastactivity" = $1 WHERE id = $2';
      await client.query(updateLastActivityQuery, [new Date(), user.userId]);
    } catch (updateErr) {
      console.error('Error checking user status or updating last activity:', updateErr);
      // Don't fail the request if we can't update last activity
    }
    
    next();
  });
}

module.exports = { 
  router, 
  setDatabaseClient,
  setSecretKey,
  authenticateToken
};