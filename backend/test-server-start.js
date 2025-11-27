// Simple test script to verify server can start
const { client, initializeDatabase } = require('./modules/database');

async function testServerStart() {
  console.log('Testing server start...');
  
  try {
    console.log('Connecting to database...');
    await client.connect();
    console.log('Database connected successfully');
    
    console.log('Initializing database...');
    const initSuccess = await initializeDatabase(client);
    console.log('Database initialization result:', initSuccess);
    
    console.log('Test completed successfully');
    await client.end();
    process.exit(0);
  } catch (error) {
    console.error('Test failed:', error.message);
    try {
      await client.end();
    } catch (endError) {
      console.error('Error closing database connection:', endError.message);
    }
    process.exit(1);
  }
}

testServerStart();