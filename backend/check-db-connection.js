const { Client } = require('pg');
require('dotenv').config();

// Database configuration - when running in Docker, connect directly to postgres service
// When running locally, connect to Docker container via exposed port
const isDocker = process.env.NODE_ENV === 'production' || process.env.RUNNING_IN_DOCKER === 'true';
const dbConfig = {
  host: process.env.DB_HOST || (isDocker ? 'postgres' : 'localhost'),
  port: process.env.DB_PORT || (isDocker ? 5432 : 5433), // Direct connection in Docker vs exposed port locally
  database: process.env.DB_NAME || process.env.POSTGRES_DB_PROD || 'eventhub',
  user: process.env.DB_USER || process.env.POSTGRES_USER_PROD || 'eventhub_user',
  password: process.env.DB_PASSWORD || process.env.POSTGRES_PASSWORD_PROD || 'eventhub_password',
};

console.log('Attempting to connect to database with config:', {
  host: dbConfig.host,
  port: dbConfig.port,
  database: dbConfig.database,
  user: dbConfig.user,
  isDocker: isDocker
});

const client = new Client(dbConfig);

client.connect()
  .then(() => {
    console.log('Successfully connected to the database');
    return client.end();
  })
  .then(() => {
    console.log('Database connection test completed successfully');
    process.exit(0);
  })
  .catch(err => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });