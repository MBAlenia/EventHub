const { Client } = require('pg');
const bcrypt = require('bcrypt');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'postgres',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'eventhub',
  user: process.env.DB_USER || 'eventhub_user',
  password: process.env.DB_PASSWORD || 'eventhub_password',
};

// Create PostgreSQL client
const client = new Client(dbConfig);

// Function to initialize database tables
const initializeDatabase = async (client) => {
  try {
    await client.connect();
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
    
    await client.query(createUsersTable);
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
    
    await client.query(createEventsTable);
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
    
    await client.query(createProposalsTable);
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
    
    await client.query(createNotificationsTable);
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
    
    await client.query(createNotificationPreferencesTable);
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
    
    await client.query(createAnalyticsTable);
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
    
    await client.query(createGamificationTable);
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
    
    await client.query(createEventRegistrationsTable);
    console.log('Event registrations table created or already exists.');
    
    // Create event_votes table
    const createEventVotesTable = `
      CREATE TABLE IF NOT EXISTS event_votes (
        id SERIAL PRIMARY KEY,
        event_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(event_id, user_id)
      )
    `;
    
    await client.query(createEventVotesTable);
    console.log('Event votes table created or already exists.');
    
    // Create settings table
    const createSettingsTable = `
      CREATE TABLE IF NOT EXISTS settings (
        id SERIAL PRIMARY KEY,
        app_name VARCHAR(255) DEFAULT 'EventHub',
        contact_email VARCHAR(255) DEFAULT 'admin@eventhub.com',
        timezone VARCHAR(255) DEFAULT 'Europe/Paris',
        proposals_tab_enabled BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    
    await client.query(createSettingsTable);
    console.log('Settings table created or already exists.');
    
    return true;
  } catch (err) {
    console.error('Error initializing database:', err.message);
    return false;
  }
};

// Function to insert sample data
const insertSampleData = async (client, sendNotificationToUser) => {
  try {
    // Check if users table is empty
    const userCountResult = await client.query('SELECT COUNT(*) FROM users');
    const userCount = parseInt(userCountResult.rows[0].count);
    console.log('Users count:', userCount);
    
    if (userCount === 0) {
      console.log('Inserting sample users...');
      await insertSampleUsers(client);
    }
    
    // Check if notifications table is empty
    const notificationCountResult = await client.query('SELECT COUNT(*) FROM notifications');
    const notificationCount = parseInt(notificationCountResult.rows[0].count);
    console.log('Notifications count:', notificationCount);
    
    if (notificationCount === 0) {
      console.log('Inserting sample notifications and analytics...');
      // Insert sample notifications after a short delay to ensure users are inserted
      setTimeout(async () => {
        await insertSampleNotifications(client, sendNotificationToUser);
        await insertSampleAnalytics(client);
      }, 1000);
    }
    
    // Initialize gamification data
    setTimeout(async () => {
      await initializeGamificationData(client);
    }, 2000);
    
    return true;
  } catch (err) {
    console.error('Error inserting sample data:', err.message);
    return false;
  }
};

// Function to insert sample users
const insertSampleUsers = async (client) => {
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

  for (const user of sampleUsers) {
    try {
      const hashedPassword = await bcrypt.hash(user.password, 10);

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

      await client.query(insertUserQuery, values);
      console.log(`User ${user.name} inserted successfully.`);
    } catch (err) {
      console.error(`Error inserting user ${user.name}:`, err.message);
    }
  }
};

// Function to insert sample notifications
const insertSampleNotifications = async (client, sendNotificationToUser) => {
  try {
    // Get the first user ID to associate notifications with
    const result = await client.query('SELECT id FROM users LIMIT 1');
    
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
      
      for (const notification of sampleNotifications) {
        try {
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
          
          const result = await client.query(insertNotificationQuery, values);
          console.log(`Notification '${notification.title}' inserted successfully.`);
          
          // Send real-time notification
          if (sendNotificationToUser) {
            sendNotificationToUser(notification.userId, result.rows[0]);
          }
        } catch (err) {
          console.error(`Error inserting notification '${notification.title}':`, err.message);
        }
      }
    }
  } catch (err) {
    console.error('Error fetching users for notifications:', err.message);
  }
};

// Function to insert sample analytics data
const insertSampleAnalytics = async (client) => {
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
  
  for (const metric of sampleAnalytics) {
    try {
      const insertAnalyticsQuery = `
        INSERT INTO analytics (metricName, value, description)
        VALUES ($1, $2, $3)
      `;
      
      const values = [
        metric.metricName,
        metric.value,
        metric.description
      ];
      
      await client.query(insertAnalyticsQuery, values);
      console.log(`Analytics metric '${metric.metricName}' inserted successfully.`);
    } catch (err) {
      console.error(`Error inserting analytics metric '${metric.metricName}':`, err.message);
    }
  }
};

// Function to initialize gamification data for all users
const initializeGamificationData = async (client) => {
  try {
    console.log('Initializing gamification data for all users...');
    
    // Check if gamification table is empty
    const result = await client.query('SELECT COUNT(*) FROM gamification');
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
      
      const result = await client.query(insertGamificationQuery);
      console.log(`Inserted ${result.rowCount} gamification records.`);
    }
  } catch (err) {
    console.error('Error initializing gamification data:', err.message);
  }
};

module.exports = {
  client,
  dbConfig,
  initializeDatabase,
  insertSampleData,
  insertSampleUsers,
  insertSampleNotifications,
  insertSampleAnalytics,
  initializeGamificationData
};