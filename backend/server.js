const express = require('express');
const { Client } = require('pg');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path');
const cors = require('cors');
const fs = require('fs');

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
                        
                        // Insert sample users if table is empty
                        client.query('SELECT COUNT(*) FROM users')
                          .then(result => {
                            const count = parseInt(result.rows[0].count);
                            if (count === 0) {
                              insertSampleUsers();
                            }
                            
                            // Always check and insert sample notifications and analytics
                            client.query('SELECT COUNT(*) FROM notifications')
                              .then(result => {
                                const count = parseInt(result.rows[0].count);
                                if (count === 0) {
                                  // Insert sample notifications after a short delay to ensure users are inserted
                                  setTimeout(() => {
                                    insertSampleNotifications();
                                    insertSampleAnalytics();
                                  }, 1000);
                                }
                              })
                              .catch(err => {
                                console.error('Error checking notifications table:', err.message);
                              });
                          })
                          .catch(err => {
                            console.error('Error checking users table:', err.message);
                          });
                      })
                      .catch(err => {
                        console.error('Error creating analytics table:', err.message);
                      });
                  })
                  .catch(err => {
                    console.error('Error creating notifications table:', err.message);
                  });
              })
              .catch(err => {
                console.error('Error creating proposals table:', err.message);
              });
          })
          .catch(err => {
            console.error('Error creating events table:', err.message);
          });
      })
      .catch(err => {
        console.error('Error creating users table:', err.message);
      });
  })
  .catch(err => {
    console.error('Error connecting to database:', err.message);
    // Continue running even if database connection fails
    console.log('Running in limited mode without database connection');
  });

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

      const values = [
        user.name, user.email, hashedPassword, user.role, user.department, user.position,
        user.phone, user.joinDate, user.location, user.interests, user.budgetPreference,
        user.availability, user.dietaryRestrictions, user.mobility, user.profileVisibility,
        user.contactSharing, user.participationHistory, user.twoFactorEnabled, user.socialLogins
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
          `;
          
          const values = [
            notification.userId,
            notification.title,
            notification.message,
            notification.type,
            notification.read,
            notification.timestamp
          ];
          
          client.query(insertNotificationQuery, values)
            .then(() => {
              console.log(`Notification '${notification.title}' inserted successfully.`);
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
    
    const values = [
      title, description, date, time, endDate, endTime, location, organizer,
      maxParticipants, minParticipants, budget, status, category, image,
      registrationDeadline, waitlistEnabled, allowPlusOnes, departmentRestriction,
      prerequisites, difficulty, dressCode, transportProvided, accommodationProvided,
      mealsIncluded, insuranceProvided, contactEmergency, pricePerParticipant,
      depositRequired, paymentMethods, cancellationPolicy, additionalFees,
      eventType, recurrencePattern, externalPartners, createdBy, approvedBy, approvedAt
    ];
    
    const result = await client.query(insertEventQuery, values);
    
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Create event error:', err);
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
app.put('/api/notifications/read-all', authenticateToken, async (req, res) => {
  try {
    const updateAllNotificationsQuery = 'UPDATE notifications SET read = true WHERE userId = $1';
    await client.query(updateAllNotificationsQuery, [req.user.userId]);
    
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    console.error('Update all notifications error:', err);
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

// Create a new proposal
app.post('/api/proposals', authenticateToken, async (req, res) => {
  try {
    const {
      title, description, justification, estimatedBudget, proposedDates,
      targetParticipants, suggestedVendors, attachments, submittedBy,
      anonymous, private: isPrivate
    } = req.body;
    
    const insertProposalQuery = `
      INSERT INTO proposals (
        title, description, justification, estimatedBudget, proposedDates,
        targetParticipants, suggestedVendors, attachments, submittedBy,
        anonymous, private
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;
    
    const values = [
      title, description, justification, estimatedBudget, proposedDates,
      targetParticipants, suggestedVendors, attachments, submittedBy,
      anonymous, isPrivate
    ];
    
    const result = await client.query(insertProposalQuery, values);
    
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Create proposal error:', err);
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

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});