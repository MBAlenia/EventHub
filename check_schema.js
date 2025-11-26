const { Client } = require('pg');

const client = new Client({
  host: 'localhost',
  port: 5432,
  database: 'eventhub',
  user: 'eventhub_user',
  password: 'eventhub_password',
});

async function checkSchema() {
  try {
    await client.connect();
    console.log('Connected to the database');
    
    const result = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'users' 
      ORDER BY ordinal_position
    `);
    
    console.log('Users table schema:');
    result.rows.forEach(row => {
      console.log(`${row.column_name}: ${row.data_type}`);
    });
    
    // Check if language column exists
    const languageColumn = result.rows.find(row => row.column_name === 'language');
    if (languageColumn) {
      console.log('\nLanguage column exists:', languageColumn);
    } else {
      console.log('\nLanguage column does not exist');
    }
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.end();
  }
}

checkSchema();