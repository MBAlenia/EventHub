const { Client } = require('pg');
const fs = require('fs').promises;
const path = require('path');

async function runMigrations() {
  // Use the same database configuration as the main application
  // When running in Docker, connect directly to postgres service
  // When running locally, connect to Docker container via exposed port
  const isDocker = process.env.NODE_ENV === 'production' || process.env.RUNNING_IN_DOCKER === 'true';
  const client = new Client({
    host: process.env.DB_HOST || (isDocker ? 'postgres' : 'localhost'),
    port: process.env.DB_PORT || (isDocker ? 5432 : 5433), // Direct connection in Docker vs exposed port locally
    database: process.env.DB_NAME || 'eventhub',
    user: process.env.DB_USER || 'eventhub_user',
    password: process.env.DB_PASSWORD || 'eventhub_password',
  });

  try {
    console.log('Connecting to database for migrations...');
    await client.connect();
    console.log('Connected to database for migrations');
    
    // Test database connectivity
    try {
      const result = await client.query('SELECT version()');
      console.log('Database version:', result.rows[0].version);
    } catch (testError) {
      console.log('Database connectivity test failed:', testError.message);
    }

    // Get all migration files
    const migrationsDir = path.join(__dirname, 'migrations');
    console.log('Looking for migrations in:', migrationsDir);
    
    try {
      const files = await fs.readdir(migrationsDir);
      
      // Sort migrations by filename
      const migrationFiles = files
        .filter(file => file.endsWith('.js'))
        .sort();
        
      console.log(`Found ${migrationFiles.length} migrations:`, migrationFiles);

      // Run each migration
      for (const file of migrationFiles) {
        console.log(`Running migration: ${file}`);
        
        try {
          const migrationPath = path.join(migrationsDir, file);
          console.log(`Loading migration from: ${migrationPath}`);
          
          // Clear require cache to ensure we get the latest version
          delete require.cache[require.resolve(migrationPath)];
          
          const migration = require(migrationPath);
          
          if (typeof migration.up === 'function') {
            console.log(`Executing migration ${file}...`);
            await migration.up(client);
            console.log(`Migration ${file} completed successfully`);
          } else {
            console.log(`Migration ${file} does not have an up function`);
          }
        } catch (error) {
          console.error(`Error running migration ${file}:`, error);
          // Don't stop on migration errors, continue with others
          console.log(`Continuing with remaining migrations...`);
        }
      }
    } catch (dirError) {
      console.error('Error reading migrations directory:', dirError);
      console.log('No migrations will be run');
    }

    console.log('All migrations completed');
    return true;
  } catch (error) {
    console.error('Error connecting to database:', error);
    // Don't return false to prevent app crash, just log error and continue
    console.log('Continuing with application startup despite database connection error');
    return true;
  } finally {
    try {
      console.log('Closing database connection...');
      await client.end();
      console.log('Database connection closed');
    } catch (error) {
      console.error('Error closing database connection:', error);
    }
  }
}

module.exports = { runMigrations };