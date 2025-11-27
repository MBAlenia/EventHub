const { Client } = require('pg');
const bcrypt = require('bcrypt');

// Database configuration
// When running in Docker, connect directly to postgres service
// When running locally, connect to Docker container via exposed port
const isDocker = process.env.NODE_ENV === 'production' || process.env.RUNNING_IN_DOCKER === 'true';
const dbConfig = {
  host: process.env.DB_HOST || (isDocker ? 'postgres' : 'localhost'),
  port: process.env.DB_PORT || (isDocker ? 5432 : 5433), // Direct connection in Docker vs exposed port locally
  database: process.env.DB_NAME || process.env.POSTGRES_DB_PROD || 'eventhub',
  user: process.env.DB_USER || process.env.POSTGRES_USER_PROD || 'eventhub_user',
  password: process.env.DB_PASSWORD || process.env.POSTGRES_PASSWORD_PROD || 'eventhub_password',
};

// Log database configuration (without password for security)
console.log('Database configuration:', {
  host: dbConfig.host,
  port: dbConfig.port,
  database: dbConfig.database,
  user: dbConfig.user,
  isDocker: isDocker
});

// Create PostgreSQL client
const client = new Client(dbConfig);

// Function to initialize database tables
const initializeDatabase = async (client) => {
  try {
    console.log('Initializing database tables...');
    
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
        participationHistory TEXT,
        twoFactorEnabled BOOLEAN DEFAULT false,
        socialLogins TEXT,
        language VARCHAR(10) DEFAULT 'en',
        lastActivity TIMESTAMP,
        status VARCHAR(50) DEFAULT 'active',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        site VARCHAR(255),
        siteColor VARCHAR(7),
        siteFlag VARCHAR(10)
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
        date DATE NOT NULL,
        time VARCHAR(50),
        endDate DATE,
        endTime VARCHAR(50),
        location VARCHAR(255),
        maxParticipants INTEGER,
        minParticipants INTEGER,
        participants INTEGER DEFAULT 0,
        budget INTEGER,
        status VARCHAR(50) DEFAULT 'draft',
        category VARCHAR(100),
        image VARCHAR(255),
        registrationDeadline DATE,
        waitlistEnabled BOOLEAN DEFAULT false,
        allowPlusOnes BOOLEAN DEFAULT false,
        departmentRestriction VARCHAR(255),
        prerequisites TEXT,
        difficulty INTEGER,
        dressCode VARCHAR(100),
        transportProvided BOOLEAN DEFAULT false,
        accommodationProvided BOOLEAN DEFAULT false,
        mealsIncluded BOOLEAN DEFAULT false,
        insuranceProvided BOOLEAN DEFAULT false,
        contactEmergency VARCHAR(255),
        pricePerParticipant INTEGER,
        depositRequired BOOLEAN DEFAULT false,
        paymentMethods TEXT,
        cancellationPolicy TEXT,
        additionalFees TEXT,
        eventType VARCHAR(50) DEFAULT 'onsite',
        recurrencePattern TEXT,
        externalPartners TEXT,
        createdBy VARCHAR(255),
        approvedBy VARCHAR(255),
        approvedAt TIMESTAMP,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        site VARCHAR(255),
        siteColor VARCHAR(7),
        siteFlag VARCHAR(10),
        withdrawalPeriod INTEGER DEFAULT 7,
        penaltyPoints INTEGER DEFAULT 10,
        accessibleToAllSites BOOLEAN DEFAULT false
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
        proposedDates TEXT,
        location VARCHAR(255),
        estimatedBudget INTEGER,
        category VARCHAR(100),
        image VARCHAR(255),
        status VARCHAR(50) DEFAULT 'proposed',
        submittedBy VARCHAR(255),
        department VARCHAR(255),
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        site VARCHAR(255),
        siteColor VARCHAR(7),
        siteFlag VARCHAR(10)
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
        is_favorite BOOLEAN DEFAULT false,
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(event_id, user_id)
      )
    `;
    
    await client.query(createEventRegistrationsTable);
    console.log('Event registrations table created or already exists.');
    
    // Add is_favorite column if it doesn't exist (migration for existing databases)
    try {
      // First check if the column exists
      const columnCheckQuery = `
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = 'event_registrations' AND column_name = 'is_favorite'
      `;
      
      const columnCheckResult = await client.query(columnCheckQuery);
      
      if (columnCheckResult.rows.length === 0) {
        // Column doesn't exist, add it
        console.log('Adding is_favorite column to event_registrations table...');
        const addIsFavoriteColumn = `
          ALTER TABLE event_registrations 
          ADD COLUMN is_favorite BOOLEAN DEFAULT false
        `;
        await client.query(addIsFavoriteColumn);
        console.log('is_favorite column added to event_registrations table.');
      } else {
        console.log('is_favorite column already exists in event_registrations table.');
      }
    } catch (err) {
      console.error('Error adding is_favorite column:', err.message);
      // Continue execution even if migration fails
    }
    
    // Add reminder_sent column if it doesn't exist (migration for existing databases)
    try {
      // First check if the column exists
      const columnCheckQuery = `
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = 'event_registrations' AND column_name = 'reminder_sent'
      `;
      
      const columnCheckResult = await client.query(columnCheckQuery);
      
      if (columnCheckResult.rows.length === 0) {
        // Column doesn't exist, add it
        console.log('Adding reminder_sent column to event_registrations table...');
        const addReminderSentColumn = `
          ALTER TABLE event_registrations 
          ADD COLUMN reminder_sent BOOLEAN DEFAULT false
        `;
        await client.query(addReminderSentColumn);
        console.log('reminder_sent column added to event_registrations table.');
      } else {
        console.log('reminder_sent column already exists in event_registrations table.');
      }
    } catch (err) {
      console.error('Error adding reminder_sent column:', err.message);
      // Continue execution even if migration fails
    }
    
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
    
    // Create saved_searches table
    const createSavedSearchesTable = `
      CREATE TABLE IF NOT EXISTS saved_searches (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        name VARCHAR(255) NOT NULL,
        search_params JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `;
    
    await client.query(createSavedSearchesTable);
    console.log('Saved searches table created or already exists.');
    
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
    
    // Create gamification_penalty table
    const createGamificationPenaltyTable = `
      CREATE TABLE IF NOT EXISTS gamification_penalty (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        event_id INTEGER NOT NULL,
        penalty_points INTEGER DEFAULT 10,
        reason VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
      )
    `;
    
    await client.query(createGamificationPenaltyTable);
    console.log('Gamification penalty table created or already exists.');
    
    // Create user_sites table for multi-site support
    const createUserSitesTable = `
      CREATE TABLE IF NOT EXISTS user_sites (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        site VARCHAR(255) NOT NULL,
        site_color VARCHAR(7),
        site_flag VARCHAR(10),
        is_primary BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(user_id, site)
      )
    `;
    
    await client.query(createUserSitesTable);
    console.log('User sites table created or already exists.');
    
    return true;
  } catch (err) {
    console.error('Error initializing database:', err.message);
    console.error('Stack trace:', err.stack);
    // Don't throw error to prevent app crash, just log it and return false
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
        try {
          await insertSampleNotifications(client, sendNotificationToUser);
          await insertSampleAnalytics(client);
        } catch (insertError) {
          console.error('Error inserting sample data:', insertError.message);
          // Continue execution even if sample data insertion fails
        }
      }, 1000);
    }
    
    // Initialize gamification data
    setTimeout(async () => {
      try {
        await initializeGamificationData(client);
      } catch (gamificationError) {
        console.error('Error initializing gamification data:', gamificationError.message);
        // Continue execution even if gamification initialization fails
      }
    }, 2000);
    
    return true;
  } catch (err) {
    console.error('Error inserting sample data:', err.message);
    console.error('Stack trace:', err.stack);
    // Don't throw error to prevent app crash, just log it and return false
    return false;
  }
};

// Function to insert sample users
const insertSampleUsers = async (client) => {
  // Use relative dates instead of hardcoded dates
  const currentDate = new Date();
  const oneYearAgo = new Date(currentDate.getFullYear() - 1, currentDate.getMonth(), currentDate.getDate());
  const twoYearsAgo = new Date(currentDate.getFullYear() - 2, currentDate.getMonth(), currentDate.getDate());
  const sixMonthsAgo = new Date(currentDate.getFullYear(), currentDate.getMonth() - 6, currentDate.getDate());
  
  const sampleUsers = [
    {
      name: 'Jean Dupont',
      email: 'jean.dupont@example.com',
      password: 'password123',
      role: 'admin',
      department: 'Marketing',
      position: 'Manager',
      phone: '06 12 34 56 78',
      joinDate: twoYearsAgo.toISOString().split('T')[0], // 2 years ago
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
      socialLogins: '["google"]',
      lastActivity: new Date(currentDate.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
      status: 'active',
      site: 'France',
      siteColor: '#0055A4',  // Blue color for France
      siteFlag: '🇫🇷'        // French flag emoji
    },
    {
      name: 'Sarah Martin',
      email: 'sarah.martin@example.com',
      password: 'password123',
      role: 'organizer',
      department: 'HR',
      position: 'Team Leader',
      phone: '06 98 76 54 32',
      joinDate: oneYearAgo.toISOString().split('T')[0], // 1 year ago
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
      socialLogins: '["facebook"]',
      lastActivity: new Date(currentDate.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
      status: 'active',
      site: 'France',
      siteColor: '#0055A4',  // Blue color for France
      siteFlag: '🇫🇷'        // French flag emoji
    },
    {
      name: 'Thomas Dubois',
      email: 'thomas.dubois@example.com',
      password: 'password123',
      role: 'member',
      department: 'IT',
      position: 'Developer',
      phone: '06 11 22 33 44',
      joinDate: sixMonthsAgo.toISOString().split('T')[0], // 6 months ago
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
      socialLogins: '[]',
      lastActivity: new Date(currentDate.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
      status: 'inactive',
      site: 'France',
      siteColor: '#0055A4',  // Blue color for France
      siteFlag: '🇫🇷'        // French flag emoji
    },
    {
      name: 'Carlos Rodriguez',
      email: 'carlos.rodriguez@example.com',
      password: 'password123',
      role: 'admin',
      department: 'Marketing',
      position: 'Regional Manager',
      phone: '06 12 34 56 79',
      joinDate: twoYearsAgo.toISOString().split('T')[0], // 2 years ago
      location: 'Madrid',
      interests: '["sport", "culture", "cuisine"]',
      budgetPreference: 50,
      availability: '["weekend", "evening"]',
      dietaryRestrictions: '["vegetarian"]',
      mobility: '["driving-license"]',
      profileVisibility: 'members',
      contactSharing: true,
      participationHistory: true,
      twoFactorEnabled: true,
      socialLogins: '["google"]',
      lastActivity: new Date(currentDate.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
      status: 'active',
      site: 'Spain',
      siteColor: '#AA151B',  // Red color for Spain
      siteFlag: '🇪🇸'        // Spanish flag emoji
    },
    {
      name: 'Maria Silva',
      email: 'maria.silva@example.com',
      password: 'password123',
      role: 'organizer',
      department: 'HR',
      position: 'Team Leader',
      phone: '06 98 76 54 33',
      joinDate: oneYearAgo.toISOString().split('T')[0], // 1 year ago
      location: 'Lisbon',
      interests: '["travel", "music", "reading"]',
      budgetPreference: 30,
      availability: '["weekend"]',
      dietaryRestrictions: '[]',
      mobility: '["driving-license", "public-transport"]',
      profileVisibility: 'public',
      contactSharing: true,
      participationHistory: true,
      twoFactorEnabled: false,
      socialLogins: '["facebook"]',
      lastActivity: new Date(currentDate.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
      status: 'active',
      site: 'Portugal',
      siteColor: '#FF0000',  // Red color for Portugal
      siteFlag: '🇵🇹'        // Portuguese flag emoji
    },
    {
      name: 'James Wilson',
      email: 'james.wilson@example.com',
      password: 'password123',
      role: 'admin',
      department: 'IT',
      position: 'Manager',
      phone: '06 11 22 33 45',
      joinDate: sixMonthsAgo.toISOString().split('T')[0], // 6 months ago
      location: 'London',
      interests: '["gaming", "technology", "movies"]',
      budgetPreference: 20,
      availability: '["evening"]',
      dietaryRestrictions: '["gluten-free"]',
      mobility: '["public-transport"]',
      profileVisibility: 'members',
      contactSharing: false,
      participationHistory: true,
      twoFactorEnabled: true,
      socialLogins: '[]',
      lastActivity: new Date(currentDate.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
      status: 'active',
      site: 'United Kingdom',
      siteColor: '#00247D',  // Blue color for United Kingdom
      siteFlag: '🇬🇧'        // UK flag emoji
    }
  ];

  for (const user of sampleUsers) {
    try {
      const hashedPassword = await bcrypt.hash(user.password, 10);

      const insertUserQuery = `
        INSERT INTO users (
          name, email, password, role, department, position, phone, joinDate, location,
          interests, budgetPreference, availability, dietaryRestrictions, mobility,
          profileVisibility, contactSharing, participationHistory, twoFactorEnabled, socialLogins, lastActivity, status, site, siteColor, siteFlag
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)
        RETURNING id
      `;

      // Convert boolean values to integers for PostgreSQL compatibility
      const contactSharingValue = user.contactSharing ? 1 : 0;
      const participationHistoryValue = user.participationHistory ? 1 : 0;
      const twoFactorEnabledValue = user.twoFactorEnabled ? 1 : 0;
      
      const values = [
        user.name, user.email, hashedPassword, user.role, user.department, user.position,
        user.phone, user.joinDate, user.location, user.interests, user.budgetPreference,
        user.availability, user.dietaryRestrictions, user.mobility, user.profileVisibility,
        contactSharingValue, participationHistoryValue, twoFactorEnabledValue, user.socialLogins,
        user.lastActivity, user.status, user.site, user.siteColor, user.siteFlag
      ];

      const result = await client.query(insertUserQuery, values);
      const userId = result.rows[0].id;
      console.log(`User ${user.name} inserted successfully with ID ${userId}.`);
      
      // Insert user site into user_sites table
      const insertUserSiteQuery = `
        INSERT INTO user_sites (user_id, site, site_color, site_flag, is_primary)
        VALUES ($1, $2, $3, $4, $5)
      `;
      
      await client.query(insertUserSiteQuery, [
        userId, user.site, user.siteColor, user.siteFlag, true
      ]);
      
      console.log(`User site for ${user.name} inserted successfully.`);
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
      
      // Use relative dates instead of hardcoded dates
      const currentDate = new Date();
      const fiveDaysAgo = new Date(currentDate.getTime() - 5 * 24 * 60 * 60 * 1000);
      const threeDaysAgo = new Date(currentDate.getTime() - 3 * 24 * 60 * 60 * 1000);
      const oneDayFuture = new Date(currentDate.getTime() + 1 * 24 * 60 * 60 * 1000);
      
      const sampleNotifications = [
        {
          userId: userId,
          title: 'Nouvel événement proposé',
          message: 'Un nouvel événement a été proposé : Weekend Ski Alpes',
          type: 'info',
          read: false,
          timestamp: fiveDaysAgo.toISOString()
        },
        {
          userId: userId,
          title: 'Inscription confirmée',
          message: 'Votre inscription à l\'événement \'Team Building Accrobranche\' a été confirmée',
          type: 'success',
          read: true,
          timestamp: threeDaysAgo.toISOString()
        },
        {
          userId: userId,
          title: 'Rappel d\'événement',
          message: 'Votre événement \'Soirée Karaoké\' aura lieu demain à 19h',
          type: 'warning',
          read: false,
          timestamp: oneDayFuture.toISOString()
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