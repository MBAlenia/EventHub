const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Client } = require('pg');

// Database configuration
const dbConfig = {
  host: 'localhost',
  port: 5433,
  database: 'eventhub',
  user: 'eventhub_user',
  password: 'eventhub_password',
};

// Create PostgreSQL client
const client = new Client(dbConfig);

// SECRET_KEY from the application
const SECRET_KEY = 'eventhub_secret_key';

async function testEventCreation() {
  try {
    // Connect to database
    await client.connect();
    console.log('Connected to database');
    
    // Find admin user
    const findUserQuery = 'SELECT * FROM users WHERE email = $1';
    const result = await client.query(findUserQuery, ['jean.dupont@example.com']);
    
    if (result.rows.length === 0) {
      console.log('Admin user not found');
      return;
    }
    
    const user = result.rows[0];
    console.log('Found user:', user.name, user.email, user.role);
    
    // Generate JWT token
    const token = jwt.sign({ 
      userId: user.id, 
      email: user.email, 
      role: user.role
    }, SECRET_KEY, { expiresIn: '24h' });
    
    console.log('Generated token:', token);
    
    // Test event creation with curl
    const testData = {
      title: 'Test Event',
      date: '2025-12-01',
      time: '10:00',
      location: 'Test Location',
      site: 'France'
    };
    
    console.log('Test data:', JSON.stringify(testData));
    
    // Close database connection
    await client.end();
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testEventCreation();