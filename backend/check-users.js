const { Client } = require('pg');

const client = new Client({
  host: 'postgres',
  port: 5432,
  database: 'eventhub',
  user: 'eventhub_user',
  password: 'eventhub_password',
});

client.connect()
  .then(() => {
    console.log('Connected to the PostgreSQL database.');
    
    // Check if users exist
    return client.query('SELECT id, name, email, role FROM users');
  })
  .then(result => {
    console.log('Users in database:');
    result.rows.forEach(user => {
      console.log(`- ${user.name} (${user.email}) - Role: ${user.role}`);
    });
    
    if (result.rows.length === 0) {
      console.log('No users found in the database.');
    }
    
    client.end();
  })
  .catch(err => {
    console.error('Error:', err.message);
    client.end();
  });