const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();

// We'll pass the database client and authenticateToken middleware as parameters
let client;
let authenticateToken;
let authorizeAdmin;

const setDependencies = (dbClient, authMiddleware, adminMiddleware) => {
  console.log('Setting users dependencies');
  client = dbClient;
  authenticateToken = authMiddleware;
  authorizeAdmin = adminMiddleware;
  
  // Define routes after dependencies are set
  defineRoutes();
  console.log('Users routes defined');
};

// Function to define routes after dependencies are set
const defineRoutes = () => {
  // Test route to verify the endpoint is working
  router.get('/test', (req, res) => {
    res.json({ message: 'Users route is working' });
  });
  
  // Add a new route to get sites accessible to the current admin
  router.get('/sites', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
      // Super-admins can see all sites
      if (req.user.role === 'super-admin') {
        const getSitesQuery = `
          SELECT DISTINCT site 
          FROM user_sites 
          ORDER BY site
        `;
        
        const sitesResult = await client.query(getSitesQuery);
        const sites = sitesResult.rows.map(row => row.site);
        
        res.json(sites);
      } else {
        // Regular admins can only see sites they have access to
        const getAdminSitesQuery = `
          SELECT DISTINCT site 
          FROM user_sites 
          WHERE user_id = $1
          ORDER BY site
        `;
        
        const sitesResult = await client.query(getAdminSitesQuery, [req.user.userId]);
        const sites = sitesResult.rows.map(row => row.site);
        
        res.json(sites);
      }
    } catch (err) {
      console.error('Get sites error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  
  // Get all users (admin only)
  router.get('/', authenticateToken, authorizeAdmin, async (req, res) => {
    console.log('USERS ROUTE CALLED - START');
    try {
      console.log('Get all users request, user:', req.user);
      
      if (req.user.role === 'super-admin') {
        // Super-admins can see all users
        const getAllUsersQuery = `
          SELECT id, name, email, role, department, position, phone, joinDate, location, interests, 
                 budgetPreference, availability, dietaryRestrictions, mobility, profileVisibility, 
                 contactSharing, participationHistory, twoFactorEnabled, socialLogins, language, 
                 lastActivity, status, site, createdAt, updatedAt 
          FROM users 
          ORDER BY name
        `;
        const usersResult = await client.query(getAllUsersQuery, []);
        console.log('Super-admin query returned', usersResult.rows.length, 'users');
        
        // Add sites information to each user
        const usersWithSites = [];
        for (const user of usersResult.rows) {
          const userSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1';
          const userSitesResult = await client.query(userSitesQuery, [user.id]);
          const userSites = userSitesResult.rows.map(row => row.site);
          
          usersWithSites.push({
            ...user,
            sites: userSites
          });
        }
        
        console.log('USERS ROUTE CALLED - END SUPER ADMIN');
        return res.json(usersWithSites);
      }
      
      // Regular admins can only see users from their sites
      // Get admin's sites
      const adminSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1';
      const adminSitesResult = await client.query(adminSitesQuery, [req.user.userId]);
      const adminSites = adminSitesResult.rows.map(row => row.site);
      
      console.log('Admin sites:', adminSites);
      
      if (adminSites.length === 0) {
        // If admin has no sites, return empty array
        console.log('Admin has no sites, returning empty array');
        console.log('USERS ROUTE CALLED - END NO SITES');
        return res.json([]);
      }
      
      // Create a single string with all sites for the query
      console.log('About to execute query with sites:', adminSites);
      
      // Get all users that belong to the admin's sites
      const getUsersBySitesQuery = `
        SELECT DISTINCT u.id, u.name, u.email, u.role, u.department, u.position, u.phone, u.joinDate, u.location, u.interests, 
               u.budgetPreference, u.availability, u.dietaryRestrictions, u.mobility, u.profileVisibility, 
               u.contactSharing, u.participationHistory, u.twoFactorEnabled, u.socialLogins, u.language, 
               u.lastActivity, u.status, u.site, u.createdAt, u.updatedAt 
        FROM users u
        LEFT JOIN user_sites us ON u.id = us.user_id
        WHERE u.site = ANY($1) OR us.site = ANY($1) OR u.role = 'super-admin'
        ORDER BY u.name
      `;
      
      // Try with array parameter first
      try {
        const usersResult = await client.query(getUsersBySitesQuery, [adminSites]);
        console.log('Admin query with array returned', usersResult.rows.length, 'users');
        
        // Add sites information to each user
        const usersWithSites = [];
        for (const user of usersResult.rows) {
          const userSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1';
          const userSitesResult = await client.query(userSitesQuery, [user.id]);
          const userSites = userSitesResult.rows.map(row => row.site);
          
          usersWithSites.push({
            ...user,
            sites: userSites
          });
        }
        
        console.log('USERS ROUTE CALLED - END WITH USERS');
        return res.json(usersWithSites);
      } catch (queryError) {
        console.error('Array query failed, trying with string:', queryError);
        
        // Fallback to string approach
        const siteConditions = adminSites.map(site => `u.site = '${site}' OR us.site = '${site}'`).join(' OR ');
        const getUsersBySitesQueryString = `
          SELECT DISTINCT u.id, u.name, u.email, u.role, u.department, u.position, u.phone, u.joinDate, u.location, u.interests, 
                 u.budgetPreference, u.availability, u.dietaryRestrictions, u.mobility, u.profileVisibility, 
                 u.contactSharing, u.participationHistory, u.twoFactorEnabled, u.socialLogins, u.language, 
                 u.lastActivity, u.status, u.site, u.createdAt, u.updatedAt 
          FROM users u
          LEFT JOIN user_sites us ON u.id = us.user_id
          WHERE (${siteConditions}) OR u.role = 'super-admin'
          ORDER BY u.name
        `;
        
        console.log('Executing fallback query:', getUsersBySitesQueryString);
        const usersResult = await client.query(getUsersBySitesQueryString, []);
        console.log('Admin query with string returned', usersResult.rows.length, 'users');
        
        // Add sites information to each user
        const usersWithSites = [];
        for (const user of usersResult.rows) {
          const userSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1';
          const userSitesResult = await client.query(userSitesQuery, [user.id]);
          const userSites = userSitesResult.rows.map(row => row.site);
          
          usersWithSites.push({
            ...user,
            sites: userSites
          });
        }
        
        console.log('USERS ROUTE CALLED - END WITH USERS (FALLBACK)');
        return res.json(usersWithSites);
      }
    } catch (err) {
      console.error('Get users error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Create a new user (admin only)
  router.post('/', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
      const { name, email, password, role = 'member', department, position, phone, joinDate, location, interests, budgetPreference, availability, dietaryRestrictions, mobility, profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins, status = 'active', site, siteColor, siteFlag } = req.body;
      
      // Admins can only create users for their own site, but super-admins can create for any site
      const userSite = site || 'France'; // Default to France if no site specified
      
      // Validate site for admins
      if (req.user.role === 'admin') {
        // Get admin's sites
        const adminSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1';
        const adminSitesResult = await client.query(adminSitesQuery, [req.user.userId]);
        const adminSites = adminSitesResult.rows.map(row => row.site);
        
        // Check if admin has access to the requested site
        if (!adminSites.includes(userSite)) {
          return res.status(403).json({ error: 'Access denied. Admins can only create users for their own site.' });
        }
      } else if (req.user.role !== 'super-admin') {
        return res.status(403).json({ error: 'Access denied. Only admins and super-admins can create users.' });
      }
      
      // Site color and flag validation
      let userSiteColor = siteColor;
      let userSiteFlag = siteFlag;
      
      // Set default color and flag based on site if not provided
      if (!userSiteColor || !userSiteFlag) {
        switch (userSite) {
          case 'France':
            userSiteColor = userSiteColor || '#0055A4';
            userSiteFlag = userSiteFlag || '🇫🇷';
            break;
          case 'Spain':
            userSiteColor = userSiteColor || '#AA151B';
            userSiteFlag = userSiteFlag || '🇪🇸';
            break;
          case 'Portugal':
            userSiteColor = userSiteColor || '#FF0000';
            userSiteFlag = userSiteFlag || '🇵🇹';
            break;
          case 'United Kingdom':
            userSiteColor = userSiteColor || '#00247D';
            userSiteFlag = userSiteFlag || '🇬🇧';
            break;
          default:
            userSiteColor = userSiteColor || '#6B7280';
            userSiteFlag = userSiteFlag || '🌐';
        }
      }
      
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
          profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins, language, site, siteColor, siteFlag, lastActivity, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25)
        RETURNING id, name, email, role, department, position, phone, joinDate, location, interests, budgetPreference, availability, dietaryRestrictions, mobility, profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins, language, site, siteColor, siteFlag, lastActivity, status, createdAt, updatedAt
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
        JSON.stringify(socialLogins), 'en', userSite, userSiteColor, userSiteFlag, new Date(), status
      ];
      
      const result = await client.query(insertUserQuery, values);
      
      // Insert the user's site into user_sites table
      if (userSite) {
        // Set default color and flag based on site
        let siteColor = '#000000';
        let siteFlag = '🏳️';
        
        switch (userSite) {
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
          default:
            siteColor = '#6B7280';
            siteFlag = '🌐';
        }
        
        const insertSiteQuery = `
          INSERT INTO user_sites (user_id, site, site_color, site_flag, is_primary)
          VALUES ($1, $2, $3, $4, $5)
        `;
        await client.query(insertSiteQuery, [result.rows[0].id, userSite, siteColor, siteFlag, true]);
      }
      
      // Get the complete user data with sites
      const userSitesQuery = 'SELECT site, site_color, site_flag, is_primary FROM user_sites WHERE user_id = $1';
      const sitesResult = await client.query(userSitesQuery, [result.rows[0].id]);
      const userSites = sitesResult.rows;
      
      res.status(201).json({ ...result.rows[0], sites: userSites });
    } catch (err) {
      console.error('Create user error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Update a user (admin only)
  router.put('/:id', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { name, email, password, role, department, position, phone, joinDate, location, interests, budgetPreference, availability, dietaryRestrictions, mobility, profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins, lastActivity, status, site, siteColor, siteFlag } = req.body;
  
      // Check if user exists
      const checkUserQuery = 'SELECT * FROM users WHERE id = $1';
      const checkResult = await client.query(checkUserQuery, [id]);
  
      if (checkResult.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      // Prevent admins from modifying super-admins
      if (req.user.role === 'admin' && checkResult.rows[0].role === 'super-admin') {
        return res.status(403).json({ error: 'Access denied. Admins cannot modify super-admins.' });
      }
      
      // Admins can only update users from their own sites, but super-admins can update users from any site
      if (req.user.role === 'admin') {
        // Get the user's sites from user_sites table
        const userSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1';
        const userSitesResult = await client.query(userSitesQuery, [id]);
        
        // Check if admin has access to any of the user's sites
        const userSites = userSitesResult.rows.map(row => row.site);
        const adminSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1';
        const adminSitesResult = await client.query(adminSitesQuery, [req.user.userId]);
        const adminSites = adminSitesResult.rows.map(row => row.site);
        
        // Check if there's any overlap between user's sites and admin's sites
        const hasAccess = userSites.some(site => adminSites.includes(site));
        
        if (!hasAccess) {
          return res.status(403).json({ error: 'Access denied. Admins can only update users from their own site.' });
        }
      } else if (req.user.role !== 'super-admin') {
        return res.status(403).json({ error: 'Access denied. Only admins and super-admins can update users.' });
      }
      
      // If site is being updated, check if it's allowed
      if (site && req.user.role === 'admin') {
        // Check if admin has access to the requested site
        const adminSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1 AND site = $2';
        const adminSitesResult = await client.query(adminSitesQuery, [req.user.userId, site]);
        
        if (adminSitesResult.rows.length === 0) {
          return res.status(403).json({ error: 'Access denied. Admins can only assign users to their own site.' });
        }
      }
      
      // Site color and flag validation
      let userSiteColor = siteColor;
      let userSiteFlag = siteFlag;
      
      // Set default color and flag based on site if not provided
      const targetSite = site || checkResult.rows[0].site;
      if (!userSiteColor || !userSiteFlag) {
        switch (targetSite) {
          case 'France':
            userSiteColor = userSiteColor || '#0055A4';
            userSiteFlag = userSiteFlag || '🇫🇷';
            break;
          case 'Spain':
            userSiteColor = userSiteColor || '#AA151B';
            userSiteFlag = userSiteFlag || '🇪🇸';
            break;
          case 'Portugal':
            userSiteColor = userSiteColor || '#FF0000';
            userSiteFlag = userSiteFlag || '🇵🇹';
            break;
          case 'United Kingdom':
            userSiteColor = userSiteColor || '#00247D';
            userSiteFlag = userSiteFlag || '🇬🇧';
            break;
          default:
            userSiteColor = userSiteColor || '#6B7280';
            userSiteFlag = userSiteFlag || '🌐';
        }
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
          twofactorenabled = $18, sociallogins = $19, language = $20, site = $21, sitecolor = $22, siteflag = $23, lastactivity = $24, status = $25, updatedat = $26
        WHERE id = $27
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
        
      // Use the provided site or keep the existing one (but it must be the admin's site for regular admins)
      const userSite = site || checkResult.rows[0].site;
  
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
        userSite,
        userSiteColor,
        userSiteFlag,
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
      
      // Admins can only delete users from their own sites, but super-admins can delete from any site
      if (req.user.role === 'admin') {
        // Get the user's sites from user_sites table
        const userSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1';
        const userSitesResult = await client.query(userSitesQuery, [id]);
        
        // Check if admin has access to any of the user's sites
        const userSites = userSitesResult.rows.map(row => row.site);
        const adminSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1';
        const adminSitesResult = await client.query(adminSitesQuery, [req.user.userId]);
        const adminSites = adminSitesResult.rows.map(row => row.site);
        
        // Check if there's any overlap between user's sites and admin's sites
        const hasAccess = userSites.some(site => adminSites.includes(site));
        
        if (!hasAccess) {
          return res.status(403).json({ error: 'Access denied. Admins can only delete users from their own site.' });
        }
      } else if (req.user.role !== 'super-admin') {
        return res.status(403).json({ error: 'Access denied. Only admins and super-admins can delete users.' });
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

module.exports = { router, setDependencies };