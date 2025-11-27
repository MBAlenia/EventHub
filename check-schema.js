const { Client } = require('pg');

async function checkSchema() {
  const client = new Client({
    host: 'localhost',
    port: 5433,
    database: 'eventhub',
    user: 'eventhub_user',
    password: 'eventhub_password',
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // Check users table schema
    console.log('\n--- Users table schema ---');
    const usersSchema = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'users' AND column_name = 'id'
    `);
    console.log('users.id:', usersSchema.rows[0]);

    // Check notifications table schema
    console.log('\n--- Notifications table schema ---');
    const notificationsSchema = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'notifications' AND column_name = 'userid'
    `);
    console.log('notifications.userId:', notificationsSchema.rows[0]);

    // Check if there are any notifications in the table
    console.log('\n--- Notifications data ---');
    const notificationsData = await client.query('SELECT COUNT(*) as count FROM notifications');
    console.log('Total notifications:', notificationsData.rows[0].count);

    if (notificationsData.rows[0].count > 0) {
      const sampleNotification = await client.query('SELECT * FROM notifications LIMIT 1');
      console.log('Sample notification:', sampleNotification.rows[0]);
    }

    // Check user_sites table schema
    console.log('\n--- User_sites table schema ---');
    const userSitesSchema = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'user_sites' AND column_name = 'user_id'
    `);
    console.log('user_sites.user_id:', userSitesSchema.rows[0]);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.end();
  }
}

checkSchema();