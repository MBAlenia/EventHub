const { Client } = require('pg');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'eventhub',
  user: process.env.DB_USER || 'eventhub_user',
  password: process.env.DB_PASSWORD || 'eventhub_password',
};

// Create PostgreSQL client
const client = new Client(dbConfig);

// Connect to the database
client.connect()
  .then(() => {
    console.log('Connected to the PostgreSQL database.');
    return populateEventRegistrations();
  })
  .then(() => {
    console.log('Event registrations populated successfully.');
    client.end();
  })
  .catch(err => {
    console.error('Error:', err.message);
    client.end();
  });

async function populateEventRegistrations() {
  // Check if we already have event registrations
  const registrationCount = await client.query('SELECT COUNT(*) FROM event_registrations');
  
  if (parseInt(registrationCount.rows[0].count) > 10) {
    console.log('Event registrations already exist. Skipping population.');
    return;
  }
  
  // Get all events
  const eventsResult = await client.query('SELECT id FROM events');
  const events = eventsResult.rows;
  
  if (events.length === 0) {
    console.log('No events found. Please populate events first.');
    return;
  }
  
  // Get all users
  const usersResult = await client.query('SELECT id FROM users');
  const users = usersResult.rows;
  
  if (users.length === 0) {
    console.log('No users found. Please populate users first.');
    return;
  }
  
  // Create sample registrations
  // We'll register random users for each event
  for (const event of events) {
    // Register 3-8 random users for each event
    const numRegistrations = Math.floor(Math.random() * 6) + 3;
    
    // Get random users
    const shuffledUsers = [...users].sort(() => 0.5 - Math.random());
    const selectedUsers = shuffledUsers.slice(0, numRegistrations);
    
    // Insert registrations
    for (const user of selectedUsers) {
      try {
        // Check if registration already exists
        const existingRegistration = await client.query(
          'SELECT * FROM event_registrations WHERE event_id = $1 AND user_id = $2',
          [event.id, user.id]
        );
        
        if (existingRegistration.rows.length === 0) {
          // Insert the registration
          await client.query(
            `INSERT INTO event_registrations (event_id, user_id, registration_date)
             VALUES ($1, $2, $3)`,
            [
              event.id,
              user.id,
              new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toISOString() // Random date in the last 30 days
            ]
          );
          console.log(`Registered user ${user.id} for event ${event.id}`);
        }
      } catch (err) {
        console.error(`Error registering user ${user.id} for event ${event.id}:`, err.message);
      }
    }
    
    // Update the event's participant count
    try {
      await client.query(
        'UPDATE events SET participants = (SELECT COUNT(*) FROM event_registrations WHERE event_id = $1) WHERE id = $1',
        [event.id]
      );
      console.log(`Updated participant count for event ${event.id}`);
    } catch (err) {
      console.error(`Error updating participant count for event ${event.id}:`, err.message);
    }
  }
  
  console.log('Event registrations inserted successfully.');
}