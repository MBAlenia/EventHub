/**
 * Database Cleanup Script
 * 
 * This script helps clean up the EventHub database by:
 * 1. Removing orphaned records
 * 2. Cleaning up old notifications
 * 3. Removing unused data
 * 4. Optimizing table structures
 * 
 * Usage: node cleanup_script.js
 */

const { Client } = require('pg');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'eventhub',
  user: process.env.DB_USER || 'eventhub_user',
  password: process.env.DB_PASSWORD || 'eventhub_password',
};

// Create PostgreSQL client
const client = new Client(dbConfig);

async function connectToDatabase() {
  try {
    await client.connect();
    console.log('Connected to the database');
  } catch (err) {
    console.error('Error connecting to the database:', err);
    process.exit(1);
  }
}

async function closeDatabaseConnection() {
  try {
    await client.end();
    console.log('Database connection closed');
  } catch (err) {
    console.error('Error closing database connection:', err);
  }
}

/**
 * Remove orphaned records from event_registrations
 * These are registrations that reference non-existent events or users
 */
async function removeOrphanedRegistrations() {
  try {
    console.log('Removing orphaned event registrations...');
    
    // Remove registrations for non-existent events
    const result1 = await client.query(`
      DELETE FROM event_registrations 
      WHERE event_id NOT IN (SELECT id FROM events)
    `);
    console.log(`Removed ${result1.rowCount} registrations for non-existent events`);
    
    // Remove registrations for non-existent users
    const result2 = await client.query(`
      DELETE FROM event_registrations 
      WHERE user_id NOT IN (SELECT id FROM users)
    `);
    console.log(`Removed ${result2.rowCount} registrations for non-existent users`);
    
  } catch (err) {
    console.error('Error removing orphaned registrations:', err);
  }
}

/**
 * Remove orphaned records from user_sites
 * These are site associations for non-existent users
 */
async function removeOrphanedUserSites() {
  try {
    console.log('Removing orphaned user sites...');
    
    // Remove user_sites entries for non-existent users
    const result = await client.query(`
      DELETE FROM user_sites 
      WHERE user_id NOT IN (SELECT id FROM users)
    `);
    console.log(`Removed ${result.rowCount} user_sites entries for non-existent users`);
    
  } catch (err) {
    console.error('Error removing orphaned user sites:', err);
  }
}

/**
 * Clean up old notifications (older than 30 days)
 */
async function cleanupOldNotifications() {
  try {
    console.log('Cleaning up old notifications...');
    
    const result = await client.query(`
      DELETE FROM notifications 
      WHERE timestamp < NOW() - INTERVAL '30 days'
    `);
    console.log(`Removed ${result.rowCount} old notifications`);
    
  } catch (err) {
    console.error('Error cleaning up old notifications:', err);
  }
}

/**
 * Remove duplicate user_sites entries
 */
async function removeDuplicateUserSites() {
  try {
    console.log('Removing duplicate user sites...');
    
    // Remove duplicates, keeping only the first entry
    const result = await client.query(`
      DELETE FROM user_sites
      WHERE id NOT IN (
        SELECT MIN(id)
        FROM user_sites
        GROUP BY user_id, site
      )
    `);
    console.log(`Removed ${result.rowCount} duplicate user_sites entries`);
    
  } catch (err) {
    console.error('Error removing duplicate user sites:', err);
  }
}

/**
 * Clean up old event votes (older than 1 year)
 */
async function cleanupOldEventVotes() {
  try {
    console.log('Cleaning up old event votes...');
    
    const result = await client.query(`
      DELETE FROM event_votes 
      WHERE created_at < NOW() - INTERVAL '1 year'
    `);
    console.log(`Removed ${result.rowCount} old event votes`);
    
  } catch (err) {
    console.error('Error cleaning up old event votes:', err);
  }
}

/**
 * Remove gamification_penalty records for non-existent users or events
 */
async function removeOrphanedGamificationPenalties() {
  try {
    console.log('Removing orphaned gamification penalties...');
    
    // Remove penalties for non-existent users
    const result1 = await client.query(`
      DELETE FROM gamification_penalty 
      WHERE user_id NOT IN (SELECT id FROM users)
    `);
    console.log(`Removed ${result1.rowCount} penalties for non-existent users`);
    
    // Remove penalties for non-existent events
    const result2 = await client.query(`
      DELETE FROM gamification_penalty 
      WHERE event_id NOT IN (SELECT id FROM events)
    `);
    console.log(`Removed ${result2.rowCount} penalties for non-existent events`);
    
  } catch (err) {
    console.error('Error removing orphaned gamification penalties:', err);
  }
}

/**
 * Remove saved searches for non-existent users
 */
async function removeOrphanedSavedSearches() {
  try {
    console.log('Removing orphaned saved searches...');
    
    const result = await client.query(`
      DELETE FROM saved_searches 
      WHERE user_id NOT IN (SELECT id FROM users)
    `);
    console.log(`Removed ${result.rowCount} saved searches for non-existent users`);
    
  } catch (err) {
    console.error('Error removing orphaned saved searches:', err);
  }
}

/**
 * Optimize tables by updating statistics
 */
async function optimizeTables() {
  try {
    console.log('Optimizing tables...');
    
    const tables = [
      'users', 'user_sites', 'events', 'event_registrations', 'proposals',
      'notifications', 'notification_preferences', 'analytics', 'gamification',
      'gamification_penalty', 'saved_searches', 'settings', 'event_votes'
    ];
    
    for (const table of tables) {
      try {
        await client.query(`ANALYZE ${table}`);
        console.log(`Analyzed table: ${table}`);
      } catch (err) {
        console.error(`Error analyzing table ${table}:`, err.message);
      }
    }
    
  } catch (err) {
    console.error('Error optimizing tables:', err);
  }
}

/**
 * Main cleanup function
 */
async function performCleanup() {
  console.log('Starting database cleanup...');
  
  try {
    await connectToDatabase();
    
    // Perform cleanup operations
    await removeOrphanedRegistrations();
    await removeOrphanedUserSites();
    await removeDuplicateUserSites();
    await cleanupOldNotifications();
    await cleanupOldEventVotes();
    await removeOrphanedGamificationPenalties();
    await removeOrphanedSavedSearches();
    await optimizeTables();
    
    console.log('Database cleanup completed successfully');
  } catch (err) {
    console.error('Error during database cleanup:', err);
  } finally {
    await closeDatabaseConnection();
  }
}

// Run the cleanup if this script is executed directly
if (require.main === module) {
  performCleanup();
}

module.exports = {
  performCleanup,
  removeOrphanedRegistrations,
  removeOrphanedUserSites,
  removeDuplicateUserSites,
  cleanupOldNotifications,
  cleanupOldEventVotes,
  removeOrphanedGamificationPenalties,
  removeOrphanedSavedSearches,
  optimizeTables
};