const fs = require('fs');
const path = require('path');

// Migration to fix notifications userId data type inconsistency
// Changes notifications.userId from VARCHAR to INTEGER to match users.id

const migration = {
  name: '006-fix-notifications-userid',
  description: 'Fix notifications userId data type inconsistency',
  async up(client) {
    console.log('Running migration: Fix notifications userId data type');
    
    try {
      // Check if notifications table exists
      try {
        await client.query('SELECT 1 FROM notifications LIMIT 1');
      } catch (error) {
        console.log('Notifications table does not exist yet, skipping migration');
        return;
      }
      
      // Check current data type of userId column
      const columnInfo = await client.query(`
        SELECT data_type 
        FROM information_schema.columns 
        WHERE table_name = 'notifications' AND column_name = 'userid'
      `);
      
      if (columnInfo.rows.length > 0 && columnInfo.rows[0].data_type === 'character varying') {
        console.log('Changing notifications.userId from VARCHAR to INTEGER...');
        
        // Create a temporary column
        await client.query('ALTER TABLE notifications ADD COLUMN user_id_temp INTEGER');
        
        // Copy data from userId to user_id_temp, converting where possible
        await client.query(`
          UPDATE notifications 
          SET user_id_temp = CAST(userId AS INTEGER)
          WHERE userId ~ '^[0-9]+$'
        `);
        
        // Drop the old column
        await client.query('ALTER TABLE notifications DROP COLUMN userId');
        
        // Rename the temporary column
        await client.query('ALTER TABLE notifications RENAME COLUMN user_id_temp TO userId');
        
        // Add the foreign key constraint
        await client.query(`
          ALTER TABLE notifications 
          ADD CONSTRAINT fk_notifications_user 
          FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
        `);
        
        console.log('Successfully changed notifications.userId to INTEGER');
      } else {
        console.log('notifications.userId is already INTEGER or does not exist, skipping migration');
      }
      
      console.log('Migration completed successfully');
    } catch (error) {
      console.error('Error running migration:', error);
      // Don't throw error to prevent app crash, just log it
      console.log('Migration failed but continuing with application startup');
    }
  },
  
  async down(client) {
    // This migration cannot be safely rolled back as we would lose data
    console.log('This migration cannot be safely rolled back');
  }
};

module.exports = migration;