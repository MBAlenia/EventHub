const fs = require('fs');
const path = require('path');

// Migration to fix missing sites for events, proposals, and users
// This ensures all entities have at least one site assigned

const migration = {
  name: '005-fix-missing-sites',
  description: 'Fix missing sites for events, proposals, and users',
  async up(client) {
    console.log('Running migration: Fix missing sites');
    
    try {
      // Check if events table exists and fix events without sites
      try {
        await client.query('SELECT 1 FROM events LIMIT 1');
        
        console.log('Fixing events without sites...');
        const eventsResult = await client.query(`
          UPDATE events 
          SET site = 'France', sitecolor = '#0055A4', siteflag = '🇫🇷' 
          WHERE site IS NULL OR site = ''
        `);
        console.log(`Fixed ${eventsResult.rowCount} events without sites`);
      } catch (error) {
        console.log('Events table does not exist yet or error querying events, skipping events fix');
      }
      
      // Check if proposals table exists and fix proposals without sites
      try {
        await client.query('SELECT 1 FROM proposals LIMIT 1');
        
        console.log('Fixing proposals without sites...');
        const proposalsResult = await client.query(`
          UPDATE proposals 
          SET site = 'France', sitecolor = '#0055A4', siteflag = '🇫🇷' 
          WHERE site IS NULL OR site = ''
        `);
        console.log(`Fixed ${proposalsResult.rowCount} proposals without sites`);
      } catch (error) {
        console.log('Proposals table does not exist yet or error querying proposals, skipping proposals fix');
      }
      
      // Check if users table exists and fix users without sites
      try {
        await client.query('SELECT 1 FROM users LIMIT 1');
        
        console.log('Fixing users without sites...');
        const usersResult = await client.query(`
          UPDATE users 
          SET site = 'France', sitecolor = '#0055A4', siteflag = '🇫🇷' 
          WHERE site IS NULL OR site = ''
        `);
        console.log(`Fixed ${usersResult.rowCount} users without sites`);
      } catch (error) {
        console.log('Users table does not exist yet or error querying users, skipping users fix');
      }
      
      // Check if user_sites table exists and ensure all users have entries
      try {
        await client.query('SELECT 1 FROM user_sites LIMIT 1');
        
        // Also ensure all users have entries in user_sites table
        console.log('Ensuring all users have entries in user_sites table...');
        const userSitesResult = await client.query(`
          INSERT INTO user_sites (user_id, site, is_primary)
          SELECT id, site, true
          FROM users
          WHERE id NOT IN (SELECT user_id FROM user_sites)
          AND site IS NOT NULL AND site != ''
          ON CONFLICT DO NOTHING
        `);
        console.log(`Added ${userSitesResult.rowCount} entries to user_sites table`);
      } catch (error) {
        console.log('user_sites table does not exist yet or error querying user_sites, skipping user_sites fix');
      }
      
      console.log('Migration completed successfully');
    } catch (error) {
      console.error('Error running migration:', error);
      // Don't throw error to prevent app crash, just log it
      console.log('Migration failed but continuing with application startup');
    }
  },
  
  async down(client) {
    // This migration cannot be rolled back as it would remove valid site assignments
    console.log('This migration cannot be rolled back');
  }
};

module.exports = migration;