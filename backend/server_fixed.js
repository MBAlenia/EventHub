const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Client } = require('pg');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Add socket.io
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const PORT = process.env.PORT || process.env.BACKEND_PORT || 5002;
const SECRET_KEY = 'eventhub_secret_key';

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'eventhub',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
};

// Create PostgreSQL client
const client = new Client(dbConfig);

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the React app build directory
const buildPath = path.join(__dirname, '../build');
if (fs.existsSync(buildPath)) {
  app.use(express.static(buildPath));
} else {
  console.warn('Build directory not found. Frontend files will not be served.');
}

// Connect to PostgreSQL database
client.connect()
  .then(() => {
    console.log('Connected to the PostgreSQL database.');
    
    // Create users table
    const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'member',
        department VARCHAR(255),
        position VARCHAR(255),
        phone VARCHAR(50),
        joinDate DATE,
        location VARCHAR(255),
        interests TEXT,
        budgetPreference INTEGER,
        availability TEXT,
        dietaryRestrictions TEXT,
        mobility TEXT,
        profileVisibility VARCHAR(50) DEFAULT 'public',
        contactSharing BOOLEAN DEFAULT false,
        participationHistory BOOLEAN DEFAULT false,
        twoFactorEnabled BOOLEAN DEFAULT false,
        socialLogins TEXT,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    
    client.query(createUsersTable)
      .then(() => {
        console.log('Users table created or already exists.');
        
        // Create events table
        const createEventsTable = `
          CREATE TABLE IF NOT EXISTS events (
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT,
            date DATE,
            time TIME,
            endDate DATE,
            endTime TIME,
            location VARCHAR(255),
            organizer VARCHAR(255),
            participants INTEGER DEFAULT 0,
            maxParticipants INTEGER,
            minParticipants INTEGER,
            budget DECIMAL,
            status VARCHAR(50) DEFAULT 'draft',
            votes INTEGER DEFAULT 0,
            category VARCHAR(255),
            image VARCHAR(255),
            registrationDeadline DATE,
            waitlistEnabled BOOLEAN DEFAULT false,
            allowPlusOnes BOOLEAN DEFAULT false,
            departmentRestriction VARCHAR(255),
            prerequisites TEXT,
            difficulty INTEGER,
            dressCode VARCHAR(255),
            transportProvided BOOLEAN DEFAULT false,
            accommodationProvided BOOLEAN DEFAULT false,
            mealsIncluded TEXT,
            insuranceProvided BOOLEAN DEFAULT false,
            contactEmergency VARCHAR(255),
            pricePerParticipant DECIMAL,
            depositRequired DECIMAL,
            paymentMethods TEXT,
            cancellationPolicy TEXT,
            additionalFees TEXT,
            eventType VARCHAR(255),
            recurrencePattern VARCHAR(255),
            externalPartners TEXT,
            createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            createdBy VARCHAR(255),
            approvedBy VARCHAR(255),
            approvedAt TIMESTAMP
          )
        `;
        
        client.query(createEventsTable)
          .then(() => {
            console.log('Events table created or already exists.');
            
            // Create proposals table
            const createProposalsTable = `
              CREATE TABLE IF NOT EXISTS proposals (
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                justification TEXT,
                estimatedBudget DECIMAL,
                proposedDates TEXT,
                targetParticipants INTEGER,
                suggestedVendors TEXT,
                attachments TEXT,
                submittedBy VARCHAR(255),
                submittedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                anonymous BOOLEAN DEFAULT false,
                private BOOLEAN DEFAULT false,
                votesCount INTEGER DEFAULT 0,
                status VARCHAR(50) DEFAULT 'submitted',
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
              )
            `;
            
            client.query(createProposalsTable)
              .then(() => {
                console.log('Proposals table created or already exists.');
                
                // Create notifications table
                const createNotificationsTable = `
                  CREATE TABLE IF NOT EXISTS notifications (
                    id SERIAL PRIMARY KEY,
                    userId VARCHAR(255) NOT NULL,
                    title VARCHAR(255) NOT NULL,
                    message TEXT,
                    type VARCHAR(50) DEFAULT 'info',
                    read BOOLEAN DEFAULT false,
                    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                  )
                `;
                
                client.query(createNotificationsTable)
                  .then(() => {
                    console.log('Notifications table created or already exists.');
                    
                    // Create notification_preferences table
                    const createNotificationPreferencesTable = `
                      CREATE TABLE IF NOT EXISTS notification_preferences (
                        id SERIAL PRIMARY KEY,
                        userId VARCHAR(255) NOT NULL,
                        eventType VARCHAR(50) NOT NULL,
                        emailEnabled BOOLEAN DEFAULT true,
                        pushEnabled BOOLEAN DEFAULT true,
                        inAppEnabled BOOLEAN DEFAULT true,
                        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        UNIQUE(userId, eventType)
                      )
                    `;
                    
                    client.query(createNotificationPreferencesTable)
                      .then(() => {
                        console.log('Notification preferences table created or already exists.');
                        
                        // Create analytics table
                        const createAnalyticsTable = `
                          CREATE TABLE IF NOT EXISTS analytics (
                            id SERIAL PRIMARY KEY,
                            metricName VARCHAR(255) NOT NULL,
                            value INTEGER NOT NULL,
                            description TEXT,
                            lastUpdated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                          )
                        `;
                        
                        client.query(createAnalyticsTable)
                          .then(() => {
                            console.log('Analytics table created or already exists.');
                            
                            // Create gamification table
                            const createGamificationTable = `
                              CREATE TABLE IF NOT EXISTS gamification (
                                id SERIAL PRIMARY KEY,
                                user_id INTEGER NOT NULL,
                                points INTEGER DEFAULT 0,
                                level INTEGER DEFAULT 1,
                                badges TEXT,
                                lastUpdated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                              )
                            `;
                            
                            console.log('Creating gamification table...');
// Function to initialize gamification data for all users
function initializeGamificationData() {
  console.log('Initializing gamification data for all users...');
  
  // Check if gamification table is empty
  client.query('SELECT COUNT(*) FROM gamification')
    .then(result => {
      const count = parseInt(result.rows[0].count);
      console.log('Gamification records count:', count);
      
      if (count === 0) {
        console.log('Inserting initial gamification records for all users...');
        
        // Insert gamification records for all existing users
        const insertGamificationQuery = `
          INSERT INTO gamification (user_id, points, level, badges)
          SELECT id, 0, 1, '[]'
          FROM users
          WHERE id NOT IN (SELECT user_id FROM gamification)
        `;
        
        return client.query(insertGamificationQuery);
      }
    })
    .then(result => {
      if (result) {
        console.log(`Inserted ${result.rowCount} gamification records.`);
      }
    })
    .catch(err => {
      console.error('Error initializing gamification data:', err.message);
    });
}

// Call this function after the database is initialized
// Add this after the notifications count check

function connect() {
  return client.connect()
    .then(() => {
      console.log('Connected to PostgreSQL database');

      // Create events table
      const createEventsTable = `
        CREATE TABLE IF NOT EXISTS events (
          id SERIAL PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          description TEXT,
          date DATE,
          location VARCHAR(255),
          type VARCHAR(50)
        )
      `;
      
      console.log('Creating events table...');
      return client.query(createEventsTable);
    })
    .then(() => {
      console.log('Events table created or already exists.');

      // Create proposals table
      const createProposalsTable = `
        CREATE TABLE IF NOT EXISTS proposals (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL,
          event_id INTEGER NOT NULL,
          title VARCHAR(255) NOT NULL,
          abstract TEXT,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
        )
      `;

      console.log('Creating proposals table...');
      return client.query(createProposalsTable);
    })
    .then(() => {
      console.log('Proposals table created or already exists.');

      // Create notifications table
      const createNotificationsTable = `
        CREATE TABLE IF NOT EXISTS notifications (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL,
          message TEXT,
          read BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `;

      console.log('Creating notifications table...');
      return client.query(createNotificationsTable);
    })
    .then(() => {
      console.log('Notifications table created or already exists.');

      // Create notification preferences table
      const createNotificationPreferencesTable = `
        CREATE TABLE IF NOT EXISTS notification_preferences (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL,
          preference_name VARCHAR(255) NOT NULL,
          preference_value BOOLEAN,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `;

      console.log('Creating notification preferences table...');
      return client.query(createNotificationPreferencesTable);
    })
    .then(() => {
      console.log('Notification preferences table created or already exists.');
      
      // Create gamification table
      const createGamificationTable = `
        CREATE TABLE IF NOT EXISTS gamification (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL,
          points INTEGER NOT NULL,
          level INTEGER NOT NULL,
          badges JSON,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `;
      
      console.log('Creating gamification table...');
      return client.query(createGamificationTable);
    })
    .then(() => {
      console.log('Gamification table created or already exists.');
      
      // Create event_registrations table
      const createEventRegistrationsTable = `
        CREATE TABLE IF NOT EXISTS event_registrations (
          id SERIAL PRIMARY KEY,
          event_id INTEGER NOT NULL,
          user_id INTEGER NOT NULL,
          registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          UNIQUE(event_id, user_id)
        )
      `;
      
      console.log('Creating event registrations table...');
      return client.query(createEventRegistrationsTable);
    })
    .then(() => {
      console.log('Event registrations table created or already exists.');
      
      // Insert sample users if table is empty
      console.log('Checking if users table is empty...');
      return client.query('SELECT COUNT(*) FROM users');
    })
    .then(result => {
      const count = parseInt(result.rows[0].count);
      console.log('Users count:', count);
      if (count === 0) {
        console.log('Inserting sample users...');
        insertSampleUsers();
      }
      
      // Always check and insert sample notifications and analytics
      console.log('Checking if notifications table is empty...');
      return client.query('SELECT COUNT(*) FROM notifications');
    })
    .then(result => {
      const count = parseInt(result.rows[0].count);
      console.log('Notifications count:', count);
      if (count === 0) {
        console.log('Inserting sample notifications and analytics...');
        // Insert sample notifications after a short delay to ensure users are inserted
        setTimeout(() => {
          insertSampleNotifications();
          insertSampleAnalytics();
        }, 1000);
      }
      
      // Initialize gamification data
      setTimeout(() => {
        initializeGamificationData();
      }, 2000);
    })
    .catch(err => {
      console.error('Error checking notifications table:', err.message);
    });

}

// Function to insert sample users
function insertSampleUsers() {
  const sampleUsers = [
    {
      name: 'Jean Dupont',
      email: 'jean.dupont@example.com',
      password: 'password123',
      role: 'admin',
      department: 'Marketing',
      position: 'Manager',
      phone: '06 12 34 56 78',
      joinDate: '2020-01-15',
      location: 'Paris',
      interests: '["sport", "culture", "cuisine"]',
      budgetPreference: 50,
      availability: '["weekend", "evening"]',
      dietaryRestrictions: '["vegetarian"]',
      mobility: '["driving-license"]',
      profileVisibility: 'members',
      contactSharing: true,
      participationHistory: true,
      twoFactorEnabled: true,
      socialLogins: '["google"]'
    },
    {
      name: 'Sarah Martin',
      email: 'sarah.martin@example.com',
      password: 'password123',
      role: 'organizer',
      department: 'HR',
      position: 'Team Leader',
      phone: '06 98 76 54 32',
      joinDate: '2019-03-22',
      location: 'Lyon',
      interests: '["travel", "music", "reading"]',
      budgetPreference: 30,
      availability: '["weekend"]',
      dietaryRestrictions: '[]',
      mobility: '["driving-license", "public-transport"]',
      profileVisibility: 'public',
      contactSharing: true,
      participationHistory: true,
      twoFactorEnabled: false,
      socialLogins: '["facebook"]'
    },
    {
      name: 'Thomas Dubois',
      email: 'thomas.dubois@example.com',
      password: 'password123',
      role: 'member',
      department: 'IT',
      position: 'Developer',
      phone: '06 11 22 33 44',
      joinDate: '2021-07-10',
      location: 'Paris',
      interests: '["gaming", "technology", "movies"]',
      budgetPreference: 20,
      availability: '["evening"]',
      dietaryRestrictions: '["gluten-free"]',
      mobility: '["public-transport"]',
      profileVisibility: 'members',
      contactSharing: false,
      participationHistory: true,
      twoFactorEnabled: true,
      socialLogins: '[]'
    }
  ];

  sampleUsers.forEach(user => {
    bcrypt.hash(user.password, 10, (err, hashedPassword) => {
      if (err) {
        console.error('Error hashing password:', err);
        return;
      }

      const insertUserQuery = `
        INSERT INTO users (
          name, email, password, role, department, position, phone, joinDate, location,
          interests, budgetPreference, availability, dietaryRestrictions, mobility,
          profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
      `;

      // Convert boolean values to integers for PostgreSQL compatibility
      const contactSharingValue = user.contactSharing ? 1 : 0;
      const participationHistoryValue = user.participationHistory ? 1 : 0;
      const twoFactorEnabledValue = user.twoFactorEnabled ? 1 : 0;
      
      const values = [
        user.name, user.email, hashedPassword, user.role, user.department, user.position,
        user.phone, user.joinDate, user.location, user.interests, user.budgetPreference,
        user.availability, user.dietaryRestrictions, user.mobility, user.profileVisibility,
        contactSharingValue, participationHistoryValue, twoFactorEnabledValue, user.socialLogins
      ];

      client.query(insertUserQuery, values)
        .then(() => {
          console.log(`User ${user.name} inserted successfully.`);
        })
        .catch(err => {
          console.error(`Error inserting user ${user.name}:`, err.message);
        });
    });
  });

  // Insert sample notifications after a short delay to ensure users are inserted
  setTimeout(() => {
    insertSampleNotifications();
    insertSampleAnalytics();
  }, 1000);
}

// Function to insert sample notifications
function insertSampleNotifications() {
  // Get the first user ID to associate notifications with
  client.query('SELECT id FROM users LIMIT 1')
    .then(result => {
      if (result.rows.length > 0) {
        const userId = result.rows[0].id;
        
        const sampleNotifications = [
          {
            userId: userId,
            title: 'Nouvel événement proposé',
            message: 'Un nouvel événement a été proposé : Weekend Ski Alpes',
            type: 'info',
            read: false,
            timestamp: '2025-11-05T10:30:00Z'
          },
          {
            userId: userId,
            title: 'Inscription confirmée',
            message: 'Votre inscription à l\'événement \'Team Building Accrobranche\' a été confirmée',
            type: 'success',
            read: true,
            timestamp: '2025-11-07T14:15:00Z'
          },
          {
            userId: userId,
            title: 'Rappel d\'événement',
            message: 'Votre événement \'Soirée Karaoké\' aura lieu demain à 19h',
            type: 'warning',
            read: false,
            timestamp: '2025-11-21T09:00:00Z'
          }
        ];
        
        sampleNotifications.forEach(notification => {
          const insertNotificationQuery = `
            INSERT INTO notifications (userId, title, message, type, read, timestamp)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
          `;
          
          // Convert boolean to integer for PostgreSQL compatibility
          const readValue = notification.read ? 1 : 0;
          
          const values = [
            notification.userId,
            notification.title,
            notification.message,
            notification.type,
            readValue,
            notification.timestamp
          ];
          
          client.query(insertNotificationQuery, values)
            .then(result => {
              console.log(`Notification '${notification.title}' inserted successfully.`);
              // Send real-time notification
              sendNotificationToUser(notification.userId, result.rows[0]);
            })
            .catch(err => {
              console.error(`Error inserting notification '${notification.title}':`, err.message);
            });
        });
      }
    })
    .catch(err => {
      console.error('Error fetching users for notifications:', err.message);
    });
}

// Function to insert sample analytics data
function insertSampleAnalytics() {
  const sampleAnalytics = [
    {
      metricName: 'eventsThisYear',
      value: 24,
      description: 'Événements cette année'
    },
    {
      metricName: 'participantsThisYear',
      value: 142,
      description: 'Participants cette année'
    },
    {
      metricName: 'satisfactionRate',
      value: 89,
      description: 'Taux de satisfaction'
    }
  ];
  
  sampleAnalytics.forEach(metric => {
    const insertAnalyticsQuery = `
      INSERT INTO analytics (metricName, value, description)
      VALUES ($1, $2, $3)
    `;
    
    const values = [
      metric.metricName,
      metric.value,
      metric.description
    ];
    
    client.query(insertAnalyticsQuery, values)
      .then(() => {
        console.log(`Analytics metric '${metric.metricName}' inserted successfully.`);
      })
      .catch(err => {
        console.error(`Error inserting analytics metric '${metric.metricName}':`, err.message);
      });
  });
}

// Authentication routes
// Register a new user
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password, role = 'member' } = req.body;
    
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
      INSERT INTO users (name, email, password, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, role
    `;
    const insertResult = await client.query(insertUserQuery, [name, email, hashedPassword, role]);
    const user = insertResult.rows[0];
    
    // Generate JWT token
    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, SECRET_KEY, { expiresIn: '24h' });
    
    res.status(201).json({ token, user });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login user
app.post('/api/login', async (req, res) => {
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
    
    // Generate JWT token
    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, SECRET_KEY, { expiresIn: '24h' });
    
    // Remove password from user object
    const { password: _, ...userWithoutPassword } = user;
    
    res.json({ token, user: userWithoutPassword });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get current user
app.get('/api/user', authenticateToken, async (req, res) => {
  try {
    const findUserQuery = 'SELECT id, name, email, role, department, position, phone, joinDate, location, interests, budgetPreference, availability, dietaryRestrictions, mobility, profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins, createdAt, updatedAt FROM users WHERE id = $1';
    const result = await client.query(findUserQuery, [req.user.userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user profile
app.put('/api/user', authenticateToken, async (req, res) => {
  try {
    const {
      name, email, department, position, phone, joinDate, location,
      interests, budgetPreference, availability, dietaryRestrictions,
      mobility, profileVisibility, contactSharing, participationHistory,
      twoFactorEnabled, socialLogins
    } = req.body;
    
    const updateUserQuery = `
      UPDATE users SET
        name = $1, email = $2, department = $3, position = $4, phone = $5,
        joindate = $6, location = $7, interests = $8, budgetpreference = $9,
        availability = $10, dietaryrestrictions = $11, mobility = $12,
        profilevisibility = $13, contactsharing = $14, participationhistory = $15,
        twofactorenabled = $16, sociallogins = $17, updatedat = $18
      WHERE id = $19
      RETURNING *
    `;
    
    // Convert boolean values to integers for PostgreSQL compatibility
    const contactSharingValue = contactSharing !== undefined ? (contactSharing ? 1 : 0) : null;
    const participationHistoryValue = participationHistory !== undefined ? (participationHistory ? 1 : 0) : null;
    const twoFactorEnabledValue = twoFactorEnabled !== undefined ? (twoFactorEnabled ? 1 : 0) : null;
    
    const values = [
      name, email, department, position, phone, joinDate, location,
      JSON.stringify(interests), budgetPreference, JSON.stringify(availability),
      JSON.stringify(dietaryRestrictions), JSON.stringify(mobility), profileVisibility,
      contactSharingValue, participationHistoryValue, twoFactorEnabledValue,
      JSON.stringify(socialLogins), new Date(), req.user.userId
    ];
    
    const result = await client.query(updateUserQuery, values);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all users (admin only)
app.get('/api/users', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const getAllUsersQuery = 'SELECT id, name, email, role, department, position, phone, joinDate, location, interests, budgetPreference, availability, dietaryRestrictions, mobility, profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins, createdAt, updatedAt FROM users';
    const result = await client.query(getAllUsersQuery);
    
    res.json(result.rows);
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all users (admin only)
app.get('/api/users', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const getAllUsersQuery = 'SELECT id, name, email, role, department, position, phone, joinDate, location, interests, budgetPreference, availability, dietaryRestrictions, mobility, profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins, createdAt, updatedAt FROM users';
    const result = await client.query(getAllUsersQuery);
    
    res.json(result.rows);
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new user (admin only)
app.post('/api/users', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const { name, email, password, role = 'member', department, position, phone, joinDate, location, interests, budgetPreference, availability, dietaryRestrictions, mobility, profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins } = req.body;
    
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
        profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
      RETURNING id, name, email, role, department, position, phone, joinDate, location, interests, budgetPreference, availability, dietaryRestrictions, mobility, profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins, createdAt, updatedAt
    `;
    
    // Convert boolean values to integers for PostgreSQL compatibility
    const contactSharingValue = contactSharing !== undefined ? (contactSharing ? 1 : 0) : 0;
    const participationHistoryValue = participationHistory !== undefined ? (participationHistory ? 1 : 0) : 0;
    const twoFactorEnabledValue = twoFactorEnabled !== undefined ? (twoFactorEnabled ? 1 : 0) : 0;
    
    const values = [
      name, email, hashedPassword, role, department, position, phone, joinDate, location,
      JSON.stringify(interests), budgetPreference, JSON.stringify(availability),
      JSON.stringify(dietaryRestrictions), JSON.stringify(mobility), profileVisibility,
      contactSharingValue, participationHistoryValue, twoFactorEnabledValue,
      JSON.stringify(socialLogins)
    ];
    
    const result = await client.query(insertUserQuery, values);
    
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Create user error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a user (admin only)
app.put('/api/users/:id', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password, role, department, position, phone, joinDate, location, interests, budgetPreference, availability, dietaryRestrictions, mobility, profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins } = req.body;
    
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
        twofactorenabled = $18, sociallogins = $19, updatedat = $20
      WHERE id = $21
      RETURNING *
    `;
    
    // Convert boolean values to integers for PostgreSQL compatibility
    const contactSharingValue = contactSharing !== undefined ? (contactSharing ? 1 : 0) : checkResult.rows[0].contactsharing;
    const participationHistoryValue = participationHistory !== undefined ? (participationHistory ? 1 : 0) : checkResult.rows[0].participationhistory;
    const twoFactorEnabledValue = twoFactorEnabled !== undefined ? (twoFactorEnabled ? 1 : 0) : checkResult.rows[0].twofactorenabled;
    
    // Handle numeric fields - convert empty strings to null
    const budgetPreferenceValue = budgetPreference !== undefined ? 
      (budgetPreference === '' || budgetPreference === null ? null : budgetPreference) : 
      checkResult.rows[0].budgetpreference;

    const values = [
      name || checkResult.rows[0].name,
      email || checkResult.rows[0].email,
      hashedPassword,
      role || checkResult.rows[0].role,
      department || checkResult.rows[0].department,
      position || checkResult.rows[0].position,
      phone || checkResult.rows[0].phone,
      joinDate || checkResult.rows[0].joindate,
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
app.delete('/api/users/:id', authenticateToken, authorizeAdmin, async (req, res) => {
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

// Events routes
// Get all events
app.get('/api/events', async (req, res) => {
  try {
    const getAllEventsQuery = 'SELECT * FROM events';
    const result = await client.query(getAllEventsQuery);
    
    res.json(result.rows);
  } catch (err) {
    console.error('Get events error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get event by ID
app.get('/api/events/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const getEventQuery = 'SELECT * FROM events WHERE id = $1';
    const result = await client.query(getEventQuery, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Get event error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new event
app.post('/api/events', authenticateToken, async (req, res) => {
  try {
    const {
      title, description, date, time, endDate, endTime, location, organizer,
      maxParticipants, minParticipants, budget, status, category, image,
      registrationDeadline, waitlistEnabled, allowPlusOnes, departmentRestriction,
      prerequisites, difficulty, dressCode, transportProvided, accommodationProvided,
      mealsIncluded, insuranceProvided, contactEmergency, pricePerParticipant,
      depositRequired, paymentMethods, cancellationPolicy, additionalFees,
      eventType, recurrencePattern, externalPartners, createdBy, approvedBy, approvedAt
    } = req.body;
    
    // Server-side validation
    const errors = [];
    
    // Title validation
    if (!title || title.trim().length < 3) {
      errors.push('Le titre doit contenir au moins 3 caractères');
    }
    
    // Date validation
    if (!date) {
      errors.push('La date de début est requise');
    }
    
    if (!time) {
      errors.push('L\'heure de début est requise');
    }
    
    // Location validation
    if (!location || location.trim().length === 0) {
      errors.push('Le lieu est requis');
    }
    
    // Participant validation
    if (maxParticipants !== undefined && maxParticipants !== null && maxParticipants !== '') {
      const max = parseInt(maxParticipants);
      if (isNaN(max) || max < 1) {
        errors.push('Le nombre maximum de participants doit être un nombre supérieur à 0');
      }
    }
    
    if (minParticipants !== undefined && minParticipants !== null && minParticipants !== '') {
      const min = parseInt(minParticipants);
      if (isNaN(min) || min < 1) {
        errors.push('Le nombre minimum de participants doit être un nombre supérieur à 0');
      }
    }
    
    if (maxParticipants && minParticipants) {
      const max = parseInt(maxParticipants);
      const min = parseInt(minParticipants);
      if (!isNaN(max) && !isNaN(min) && max < min) {
        errors.push('Le nombre maximum de participants doit être supérieur ou égal au minimum');
      }
    }
    
    // Price validation
    if (pricePerParticipant !== undefined && pricePerParticipant !== null && pricePerParticipant !== '') {
      const price = parseFloat(pricePerParticipant);
      if (isNaN(price) || price < 0) {
        errors.push('Le prix par participant ne peut pas être négatif');
      }
    }
    
    // Budget validation
    if (budget !== undefined && budget !== null && budget !== '') {
      const budgetValue = parseFloat(budget);
      if (isNaN(budgetValue) || budgetValue < 0) {
        errors.push('Le budget ne peut pas être négatif');
      }
    }
    
    // End date validation
    if (endDate && date) {
      const startDate = new Date(`${date}T${time}`);
      const endDateTime = new Date(`${endDate}T${endTime || '00:00'}`);
      
      if (isNaN(startDate.getTime()) || isNaN(endDateTime.getTime())) {
        errors.push('Les dates doivent être valides');
      } else if (endDateTime < startDate) {
        errors.push('La date de fin doit être postérieure à la date de début');
      }
    }
    
    // Return validation errors if any
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }
    
    const insertEventQuery = `
      INSERT INTO events (
        title, description, date, time, endDate, endTime, location, organizer,
        maxParticipants, minParticipants, budget, status, category, image,
        registrationDeadline, waitlistEnabled, allowPlusOnes, departmentRestriction,
        prerequisites, difficulty, dressCode, transportProvided, accommodationProvided,
        mealsIncluded, insuranceProvided, contactEmergency, pricePerParticipant,
        depositRequired, paymentMethods, cancellationPolicy, additionalFees,
        eventType, recurrencePattern, externalPartners, createdBy, approvedBy, approvedAt
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17,
        $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32,
        $33, $34, $35, $36, $37
      ) RETURNING *
    `;
    
    // Convert boolean values to integers for PostgreSQL compatibility
    const waitlistEnabledValue = waitlistEnabled ? 1 : 0;
    const allowPlusOnesValue = allowPlusOnes ? 1 : 0;
    const transportProvidedValue = transportProvided ? 1 : 0;
    const accommodationProvidedValue = accommodationProvided ? 1 : 0;
    const insuranceProvidedValue = insuranceProvided ? 1 : 0;
    
    const values = [
      title, description, date, time, endDate, endTime, location, organizer,
      maxParticipants, minParticipants, budget, status, category, image,
      registrationDeadline, waitlistEnabledValue, allowPlusOnesValue, departmentRestriction,
      prerequisites, difficulty, dressCode, transportProvidedValue, accommodationProvidedValue,
      mealsIncluded, insuranceProvidedValue, contactEmergency, pricePerParticipant,
      depositRequired, paymentMethods, cancellationPolicy, additionalFees,
      eventType, recurrencePattern, externalPartners, createdBy, approvedBy, approvedAt
    ];
    
    const result = await client.query(insertEventQuery, values);
    
    // Send notification to all users about new event
    const newEvent = result.rows[0];
    const getUsersQuery = 'SELECT id FROM users';
    const usersResult = await client.query(getUsersQuery);
    
    const notificationPromises = usersResult.rows.map(user => {
      const insertNotificationQuery = `
        INSERT INTO notifications (userId, title, message, type, read, timestamp)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `;
      
      const notificationValues = [
        user.id,
        'Nouvel événement',
        `Un nouvel événement a été créé : ${newEvent.title}`,
        'info',
        0, // unread
        new Date().toISOString()
      ];
      
      return client.query(insertNotificationQuery, notificationValues)
        .then(notificationResult => {
          // Send real-time notification
          sendNotificationToUser(user.id, notificationResult.rows[0]);
          return notificationResult.rows[0];
        });
    });
    
    // Wait for all notifications to be sent
    await Promise.all(notificationPromises);
    
    res.status(201).json(newEvent);
  } catch (err) {
    console.error('Create event error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update an event
app.put('/api/events/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title, description, date, time, endDate, endTime, location, organizer,
      maxParticipants, minParticipants, budget, status, category, image,
      registrationDeadline, waitlistEnabled, allowPlusOnes, departmentRestriction,
      prerequisites, difficulty, dressCode, transportProvided, accommodationProvided,
      mealsIncluded, insuranceProvided, contactEmergency, pricePerParticipant,
      depositRequired, paymentMethods, cancellationPolicy, additionalFees,
      eventType, recurrencePattern, externalPartners, approvedBy, approvedAt
    } = req.body;
    
    // First, check if the event exists
    const getEventQuery = 'SELECT * FROM events WHERE id = $1';
    const getEventResult = await client.query(getEventQuery, [id]);
    
    if (getEventResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    // Server-side validation for update
    const errors = [];
    
    // Title validation
    if (title !== undefined && (!title || title.trim().length < 3)) {
      errors.push('Le titre doit contenir au moins 3 caractères');
    }
    
    // Date validation
    if (date !== undefined && !date) {
      errors.push('La date de début est requise');
    }
    
    if (time !== undefined && !time) {
      errors.push('L\'heure de début est requise');
    }
    
    // Location validation
    if (location !== undefined && (!location || location.trim().length === 0)) {
      errors.push('Le lieu est requis');
    }
    
    // Participant validation
    if (maxParticipants !== undefined && maxParticipants !== null && maxParticipants !== '') {
      const max = parseInt(maxParticipants);
      if (isNaN(max) || max < 1) {
        errors.push('Le nombre maximum de participants doit être un nombre supérieur à 0');
      }
    }
    
    if (minParticipants !== undefined && minParticipants !== null && minParticipants !== '') {
      const min = parseInt(minParticipants);
      if (isNaN(min) || min < 1) {
        errors.push('Le nombre minimum de participants doit être un nombre supérieur à 0');
      }
    }
    
    if (maxParticipants !== undefined && minParticipants !== undefined && maxParticipants && minParticipants) {
      const max = parseInt(maxParticipants);
      const min = parseInt(minParticipants);
      if (!isNaN(max) && !isNaN(min) && max < min) {
        errors.push('Le nombre maximum de participants doit être supérieur ou égal au minimum');
      }
    }
    
    // Price validation
    if (pricePerParticipant !== undefined && pricePerParticipant !== null && pricePerParticipant !== '') {
      const price = parseFloat(pricePerParticipant);
      if (isNaN(price) || price < 0) {
        errors.push('Le prix par participant ne peut pas être négatif');
      }
    }
    
    // Budget validation
    if (budget !== undefined && budget !== null && budget !== '') {
      const budgetValue = parseFloat(budget);
      if (isNaN(budgetValue) || budgetValue < 0) {
        errors.push('Le budget ne peut pas être négatif');
      }
    }
    
    // End date validation
    if (endDate !== undefined && date !== undefined && endDate && date) {
      const startDate = new Date(`${date}T${time || getEventResult.rows[0].time}`);
      const endDateTime = new Date(`${endDate}T${endTime || '00:00'}`);
      
      if (isNaN(startDate.getTime()) || isNaN(endDateTime.getTime())) {
        errors.push('Les dates doivent être valides');
      } else if (endDateTime < startDate) {
        errors.push('La date de fin doit être postérieure à la date de début');
      }
    }
    
    // Return validation errors if any
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }
    
    // Update the event
    const updateEventQuery = `
      UPDATE events SET
        title = $1, description = $2, date = $3, time = $4, endDate = $5, endTime = $6,
        location = $7, organizer = $8, maxParticipants = $9, minParticipants = $10,
        budget = $11, status = $12, category = $13, image = $14,
        registrationDeadline = $15, waitlistEnabled = $16, allowPlusOnes = $17,
        departmentRestriction = $18, prerequisites = $19, difficulty = $20,
        dressCode = $21, transportProvided = $22, accommodationProvided = $23,
        mealsIncluded = $24, insuranceProvided = $25, contactEmergency = $26,
        pricePerParticipant = $27, depositRequired = $28, paymentMethods = $29,
        cancellationPolicy = $30, additionalFees = $31, eventType = $32,
        recurrencePattern = $33, externalPartners = $34, approvedBy = $35,
        approvedAt = $36, updatedAt = $37
      WHERE id = $38
      RETURNING *
    `;
    
    // Convert boolean values to integers for PostgreSQL compatibility
    const waitlistEnabledValue = waitlistEnabled !== undefined ? (waitlistEnabled ? 1 : 0) : getEventResult.rows[0].waitlistenabled;
    const allowPlusOnesValue = allowPlusOnes !== undefined ? (allowPlusOnes ? 1 : 0) : getEventResult.rows[0].allowplusones;
    const transportProvidedValue = transportProvided !== undefined ? (transportProvided ? 1 : 0) : getEventResult.rows[0].transportprovided;
    const accommodationProvidedValue = accommodationProvided !== undefined ? (accommodationProvided ? 1 : 0) : getEventResult.rows[0].accommodationprovided;
    const insuranceProvidedValue = insuranceProvided !== undefined ? (insuranceProvided ? 1 : 0) : getEventResult.rows[0].insuranceprovided;
    
    // Handle numeric fields - convert empty strings to null
    const maxParticipantsValue = maxParticipants !== undefined ? 
      (maxParticipants === '' || maxParticipants === null ? null : maxParticipants) : 
      getEventResult.rows[0].maxparticipants;
      
    const minParticipantsValue = minParticipants !== undefined ? 
      (minParticipants === '' || minParticipants === null ? null : minParticipants) : 
      getEventResult.rows[0].minparticipants;
      
    const budgetValue = budget !== undefined ? 
      (budget === '' || budget === null ? null : budget) : 
      getEventResult.rows[0].budget;
      
    const pricePerParticipantValue = pricePerParticipant !== undefined ? 
      (pricePerParticipant === '' || pricePerParticipant === null ? null : pricePerParticipant) : 
      getEventResult.rows[0].priceperparticipant;
      
    const difficultyValue = difficulty !== undefined ? 
      (difficulty === '' || difficulty === null ? null : difficulty) : 
      getEventResult.rows[0].difficulty;
      
    const depositRequiredValue = depositRequired !== undefined ? 
      (depositRequired === '' || depositRequired === null ? null : depositRequired) : 
      getEventResult.rows[0].depositrequired;

    const values = [
      title || getEventResult.rows[0].title,
      description || getEventResult.rows[0].description,
      date || getEventResult.rows[0].date,
      time || getEventResult.rows[0].time,
      endDate || getEventResult.rows[0].enddate,
      endTime || getEventResult.rows[0].endtime,
      location || getEventResult.rows[0].location,
      organizer || getEventResult.rows[0].organizer,
      maxParticipantsValue,
      minParticipantsValue,
      budgetValue,
      status || getEventResult.rows[0].status,
      category || getEventResult.rows[0].category,
      image || getEventResult.rows[0].image,
      registrationDeadline || getEventResult.rows[0].registrationdeadline,
      waitlistEnabledValue,
      allowPlusOnesValue,
      departmentRestriction || getEventResult.rows[0].departmentrestriction,
      prerequisites || getEventResult.rows[0].prerequisites,
      difficultyValue,
      dressCode || getEventResult.rows[0].dresscode,
      transportProvidedValue,
      accommodationProvidedValue,
      mealsIncluded || getEventResult.rows[0].mealsincluded,
      insuranceProvidedValue,
      contactEmergency || getEventResult.rows[0].contactemergency,
      pricePerParticipantValue,
      depositRequiredValue,
      paymentMethods || getEventResult.rows[0].paymentmethods,
      cancellationPolicy || getEventResult.rows[0].cancellationpolicy,
      additionalFees || getEventResult.rows[0].additionalfees,
      eventType || getEventResult.rows[0].eventtype,
      recurrencePattern || getEventResult.rows[0].recurrencepattern,
      externalPartners || getEventResult.rows[0].externalpartners,
      approvedBy || getEventResult.rows[0].approvedby,
      approvedAt || getEventResult.rows[0].approvedat,
      new Date(),
      id
    ];
    
    const result = await client.query(updateEventQuery, values);
    
    // Send notification to all users about event update
    const updatedEvent = result.rows[0];
    const getUsersQuery = 'SELECT id FROM users';
    const usersResult = await client.query(getUsersQuery);
    
    const notificationPromises = usersResult.rows.map(user => {
      const insertNotificationQuery = `
        INSERT INTO notifications (userId, title, message, type, read, timestamp)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `;
      
      const notificationValues = [
        user.id,
        'Événement mis à jour',
        `L'événement ${updatedEvent.title} a été mis à jour`,
        'info',
        0, // unread
        new Date().toISOString()
      ];
      
      return client.query(insertNotificationQuery, notificationValues)
        .then(notificationResult => {
          // Send real-time notification
          sendNotificationToUser(user.id, notificationResult.rows[0]);
          return notificationResult.rows[0];
        });
    });
    
    // Wait for all notifications to be sent
    await Promise.all(notificationPromises);
    
    res.json(updatedEvent);
  } catch (err) {
    console.error('Update event error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete an event
app.delete('/api/events/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // First, check if the event exists
    const getEventQuery = 'SELECT * FROM events WHERE id = $1';
    const getEventResult = await client.query(getEventQuery, [id]);
    
    if (getEventResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    // Delete the event
    const deleteEventQuery = 'DELETE FROM events WHERE id = $1';
    await client.query(deleteEventQuery, [id]);
    
    // Send notification to all users about event cancellation
    const deletedEvent = getEventResult.rows[0];
    const getUsersQuery = 'SELECT id FROM users';
    const usersResult = await client.query(getUsersQuery);
    
    const notificationPromises = usersResult.rows.map(user => {
      const insertNotificationQuery = `
        INSERT INTO notifications (userId, title, message, type, read, timestamp)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `;
      
      const notificationValues = [
        user.id,
        'Événement annulé',
        `L'événement ${deletedEvent.title} a été annulé`,
        'warning',
        0, // unread
        new Date().toISOString()
      ];
      
      return client.query(insertNotificationQuery, notificationValues)
        .then(notificationResult => {
          // Send real-time notification
          sendNotificationToUser(user.id, notificationResult.rows[0]);
          return notificationResult.rows[0];
        });
    });
    
    // Wait for all notifications to be sent
    await Promise.all(notificationPromises);
    
    res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    console.error('Delete event error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Event registration and participant management routes
// Register user for an event
app.post('/api/events/:id/register', authenticateToken, async (req, res) => {
  try {
    const { id: eventId } = req.params;
    const { userId } = req.body;
    
    // Check if the event exists
    const getEventQuery = 'SELECT * FROM events WHERE id = $1';
    const eventResult = await client.query(getEventQuery, [eventId]);
    
    if (eventResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    const event = eventResult.rows[0];
    
    // Check if user is already registered
    const checkRegistrationQuery = 'SELECT * FROM event_registrations WHERE event_id = $1 AND user_id = $2';
    const registrationResult = await client.query(checkRegistrationQuery, [eventId, userId]);
    
    if (registrationResult.rows.length > 0) {
      return res.status(400).json({ error: 'User already registered for this event' });
    }
    
    // Check if event is full
    if (event.participants >= event.maxparticipants) {
      return res.status(400).json({ error: 'Event is full' });
    }
    
    // Register user for the event
    const insertRegistrationQuery = `
      INSERT INTO event_registrations (event_id, user_id, registration_date)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    
    const registrationValues = [
      eventId,
      userId,
      new Date().toISOString()
    ];
    
    await client.query(insertRegistrationQuery, registrationValues);
    
    // Update event participant count
    const updateEventQuery = 'UPDATE events SET participants = participants + 1 WHERE id = $1';
    await client.query(updateEventQuery, [eventId]);
    
    // Get updated event
    const updatedEventResult = await client.query(getEventQuery, [eventId]);
    const updatedEvent = updatedEventResult.rows[0];
    
    res.status(201).json({ 
      message: 'User registered for event successfully',
      event: updatedEvent
    });
  } catch (err) {
    console.error('Register for event error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Unregister user from an event
app.post('/api/events/:id/unregister', authenticateToken, async (req, res) => {
  try {
    const { id: eventId } = req.params;
    const { userId } = req.body;
    
    // Check if the event exists
    const getEventQuery = 'SELECT * FROM events WHERE id = $1';
    const eventResult = await client.query(getEventQuery, [eventId]);
    
    if (eventResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    // Check if user is registered
    const checkRegistrationQuery = 'SELECT * FROM event_registrations WHERE event_id = $1 AND user_id = $2';
    const registrationResult = await client.query(checkRegistrationQuery, [eventId, userId]);
    
    if (registrationResult.rows.length === 0) {
      return res.status(400).json({ error: 'User is not registered for this event' });
    }
    
    // Unregister user from the event
    const deleteRegistrationQuery = 'DELETE FROM event_registrations WHERE event_id = $1 AND user_id = $2';
    await client.query(deleteRegistrationQuery, [eventId, userId]);
    
    // Update event participant count
    const updateEventQuery = 'UPDATE events SET participants = participants - 1 WHERE id = $1';
    await client.query(updateEventQuery, [eventId]);
    
    // Get updated event
    const updatedEventResult = await client.query(getEventQuery, [eventId]);
    const updatedEvent = updatedEventResult.rows[0];
    
    res.json({ 
      message: 'User unregistered from event successfully',
      event: updatedEvent
    });
  } catch (err) {
    console.error('Unregister from event error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get event participants (admin only)
app.get('/api/events/:id/participants', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const { id: eventId } = req.params;
    
    // Check if the event exists
    const getEventQuery = 'SELECT * FROM events WHERE id = $1';
    const eventResult = await client.query(getEventQuery, [eventId]);
    
    if (eventResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    // Get participants
    const getParticipantsQuery = `
      SELECT u.id, u.name, u.email, u.role, er.registration_date
      FROM event_registrations er
      JOIN users u ON er.user_id = u.id
      WHERE er.event_id = $1
      ORDER BY er.registration_date
    `;
    
    const participantsResult = await client.query(getParticipantsQuery, [eventId]);
    
    res.json(participantsResult.rows);
  } catch (err) {
    console.error('Get event participants error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add participant to event (admin only)
app.post('/api/events/:id/participants', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const { id: eventId } = req.params;
    const { userId } = req.body;
    
    // Check if the event exists
    const getEventQuery = 'SELECT * FROM events WHERE id = $1';
    const eventResult = await client.query(getEventQuery, [eventId]);
    
    if (eventResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    const event = eventResult.rows[0];
    
    // Check if user is already registered
    const checkRegistrationQuery = 'SELECT * FROM event_registrations WHERE event_id = $1 AND user_id = $2';
    const registrationResult = await client.query(checkRegistrationQuery, [eventId, userId]);
    
    if (registrationResult.rows.length > 0) {
      return res.status(400).json({ error: 'User already registered for this event' });
    }
    
    // Check if event is full
    if (event.participants >= event.maxparticipants) {
      return res.status(400).json({ error: 'Event is full' });
    }
    
    // Register user for the event
    const insertRegistrationQuery = `
      INSERT INTO event_registrations (event_id, user_id, registration_date)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    
    const registrationValues = [
      eventId,
      userId,
      new Date().toISOString()
    ];
    
    await client.query(insertRegistrationQuery, registrationValues);
    
    // Update event participant count
    const updateEventQuery = 'UPDATE events SET participants = participants + 1 WHERE id = $1';
    await client.query(updateEventQuery, [eventId]);
    
    // Get updated event
    const updatedEventResult = await client.query(getEventQuery, [eventId]);
    const updatedEvent = updatedEventResult.rows[0];
    
    res.status(201).json({ 
      message: 'Participant added to event successfully',
      event: updatedEvent
    });
  } catch (err) {
    console.error('Add participant to event error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Remove participant from event (admin only)
app.delete('/api/events/:id/participants/:userId', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const { id: eventId, userId } = req.params;
    
    // Check if the event exists
    const getEventQuery = 'SELECT * FROM events WHERE id = $1';
    const eventResult = await client.query(getEventQuery, [eventId]);
    
    if (eventResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    // Check if user is registered
    const checkRegistrationQuery = 'SELECT * FROM event_registrations WHERE event_id = $1 AND user_id = $2';
    const registrationResult = await client.query(checkRegistrationQuery, [eventId, userId]);
    
    if (registrationResult.rows.length === 0) {
      return res.status(400).json({ error: 'User is not registered for this event' });
    }
    
    // Unregister user from the event
    const deleteRegistrationQuery = 'DELETE FROM event_registrations WHERE event_id = $1 AND user_id = $2';
    await client.query(deleteRegistrationQuery, [eventId, userId]);
    
    // Update event participant count
    const updateEventQuery = 'UPDATE events SET participants = participants - 1 WHERE id = $1';
    await client.query(updateEventQuery, [eventId]);
    
    // Get updated event
    const updatedEventResult = await client.query(getEventQuery, [eventId]);
    const updatedEvent = updatedEventResult.rows[0];
    
    res.json({ 
      message: 'Participant removed from event successfully',
      event: updatedEvent
    });
  } catch (err) {
    console.error('Remove participant from event error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add gamification points to a user
app.post('/api/gamification/:userId/points', authenticateToken, authorizeAdmin, async (req, res) => {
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
app.get('/api/gamification/:userId', authenticateToken, async (req, res) => {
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

// Get leaderboard
app.get('/api/gamification/leaderboard', async (req, res) => {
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

// Proposals routes
// Get all proposals
app.get('/api/proposals', async (req, res) => {
  try {
    const getAllProposalsQuery = 'SELECT * FROM proposals';
    const result = await client.query(getAllProposalsQuery);
    
    res.json(result.rows);
  } catch (err) {
    console.error('Get proposals error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new proposal
app.post('/api/proposals', authenticateToken, async (req, res) => {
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
    
    const values = [
      title, description, justification, estimatedBudget, proposedDates,
      targetParticipants, suggestedVendors, attachments, submittedBy,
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
          // Send real-time notification
          sendNotificationToUser(user.id, notificationResult.rows[0]);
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
app.put('/api/proposals/:id', authenticateToken, async (req, res) => {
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
    
    // Handle numeric fields - convert empty strings to null
    const estimatedBudgetValue = estimatedBudget !== undefined ? 
      (estimatedBudget === '' || estimatedBudget === null ? null : estimatedBudget) : 
      currentProposal.estimatedbudget;
      
    const targetParticipantsValue = targetParticipants !== undefined ? 
      (targetParticipants === '' || targetParticipants === null ? null : targetParticipants) : 
      currentProposal.targetparticipants;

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
app.delete('/api/proposals/:id', authenticateToken, async (req, res) => {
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

// Notifications routes
// Get all notifications for a user
app.get('/api/notifications', authenticateToken, async (req, res) => {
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
app.put('/api/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const updateNotificationQuery = 'UPDATE notifications SET read = 1 WHERE id = $1 AND userId = $2';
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
app.put('/api/notifications/read-all', authenticateToken, async (req, res) => {
  try {
    const updateAllNotificationsQuery = 'UPDATE notifications SET read = 1 WHERE userId = $1';
    await client.query(updateAllNotificationsQuery, [req.user.userId]);
    
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    console.error('Update all notifications error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Mark notification as unread
app.put('/api/notifications/:id/unread', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const updateNotificationQuery = 'UPDATE notifications SET read = 0 WHERE id = $1 AND userId = $2 RETURNING *';
    const result = await client.query(updateNotificationQuery, [id, req.user.userId]);
    
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    
    // Send real-time notification update
    const updatedNotification = result.rows[0];
    sendNotificationToUser(req.user.userId, {
      type: 'notification_updated',
      data: updatedNotification
    });
    
    res.json({ message: 'Notification marked as unread', notification: updatedNotification });
  } catch (err) {
    console.error('Update notification error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Notification preferences routes
// Get notification preferences for a user
app.get('/api/notification-preferences', authenticateToken, async (req, res) => {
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
app.put('/api/notification-preferences/:eventType', authenticateToken, async (req, res) => {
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

// Analytics routes
// Get all analytics data
app.get('/api/analytics', authenticateToken, async (req, res) => {
  try {
    // Only allow organizers and admins to access analytics
    if (req.user.role === 'member') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const getAllAnalyticsQuery = 'SELECT * FROM analytics';
    const result = await client.query(getAllAnalyticsQuery);
    
    res.json(result.rows);
  } catch (err) {
    console.error('Get analytics error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Middleware to authenticate JWT token
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
}

// Middleware to authorize admin users
function authorizeAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'EventHub API is running' });
});

// The "catchall" handler: for any request that doesn't
// match one above, send back React's index.html file.
app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, '../build/index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).json({ 
      error: 'Frontend not built yet', 
      message: 'Please run "npm run build" to build the frontend application first.' 
    });
  }
});

// Create HTTP server and attach Socket.IO
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // In production, restrict this to your frontend domain
    methods: ["GET", "POST"]
  }
});

// Store connected users
const connectedUsers = new Map();

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  // When a user authenticates, store their socket
  socket.on('authenticate', (userId) => {
    connectedUsers.set(userId, socket.id);
    console.log(`User ${userId} authenticated with socket ${socket.id}`);
  });
  
  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    // Remove user from connected users map
    for (let [userId, socketId] of connectedUsers) {
      if (socketId === socket.id) {
        connectedUsers.delete(userId);
        break;
      }
    }
  });
});

// Function to send notification to a specific user
function sendNotificationToUser(userId, notification) {
  const socketId = connectedUsers.get(userId);
  if (socketId) {
    io.to(socketId).emit('notification', notification);
  }
}

// Change from app.listen to server.listen
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
