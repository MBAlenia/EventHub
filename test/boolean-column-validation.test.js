// Boolean Column Validation Test
// This test verifies that boolean columns in PostgreSQL are properly handled in queries

const { Client } = require('pg');
const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5002';
const dbConfig = {
  host: 'localhost',
  port: 5432,
  database: 'eventhub',
  user: 'eventhub_user',
  password: 'eventhub_password',
};

// Create PostgreSQL client for direct database testing
const dbClient = new Client(dbConfig);

describe('Boolean Column Validation', () => {
  // Connect to database before running tests
  beforeAll(async () => {
    try {
      await dbClient.connect();
    } catch (error) {
      console.error('Error connecting to database:', error);
    }
  });

  // Close database connection after tests
  afterAll(async () => {
    try {
      await dbClient.end();
    } catch (error) {
      console.error('Error closing database connection:', error);
    }
  });

  // Test 1: Direct database query with boolean column
  test('should correctly handle boolean columns in direct database queries', async () => {
    // Insert test notification with explicit boolean values
    const insertQuery = `
      INSERT INTO notifications (userId, title, message, type, read, timestamp)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    const testNotification = {
      userId: 'test-user-1',
      title: 'Test Notification',
      message: 'Test message for boolean validation',
      type: 'info',
      read: false, // Boolean value
      timestamp: new Date().toISOString()
    };
    
    try {
      const result = await dbClient.query(insertQuery, [
        testNotification.userId,
        testNotification.title,
        testNotification.message,
        testNotification.type,
        testNotification.read, // This should work correctly
        testNotification.timestamp
      ]);
      
      expect(result.rows).toHaveLength(1);
      expect(result.rows[0].read).toBe(false);
      
      // Test querying with boolean condition
      const selectQuery = `
        SELECT * FROM notifications 
        WHERE userId = $1 AND read = $2
      `;
      
      const selectResult = await dbClient.query(selectQuery, [
        testNotification.userId,
        false // Boolean value in WHERE clause
      ]);
      
      expect(selectResult.rows).toHaveLength(1);
      expect(selectResult.rows[0].read).toBe(false);
      
      // Clean up - delete test notification
      const deleteQuery = 'DELETE FROM notifications WHERE id = $1';
      await dbClient.query(deleteQuery, [result.rows[0].id]);
      
    } catch (error) {
      console.error('Error in direct database boolean test:', error);
      throw error;
    }
  });

  // Test 2: Direct database query with incorrect integer comparison (should fail)
  test('should detect incorrect integer comparison with boolean columns', async () => {
    // This test verifies that using integers instead of booleans fails appropriately
    const selectQuery = `
      SELECT * FROM notifications 
      WHERE read = $1
    `;
    
    // This should throw an error because we're comparing boolean with integer
    await expect(dbClient.query(selectQuery, [0]))
      .rejects
      .toThrow(/operator does not exist: boolean = integer/);
  });

  // Test 3: API endpoint that uses boolean columns
  test('should correctly handle boolean columns in API endpoints', async () => {
    // Test the stats endpoint which was previously failing due to boolean column issues
    try {
      const response = await axios.get(`${BASE_URL}/api/settings/stats`);
      
      // Verify the response structure
      expect(response.status).toBe(200);
      expect(response.data).toBeDefined();
      expect(response.data.system).toBeDefined();
      expect(typeof response.data.system.total_notifications).toBe('string'); // PostgreSQL returns numbers as strings
      expect(typeof response.data.system.unread_notifications).toBe('string');
      
      // Verify values are reasonable (should be non-negative)
      const totalNotifications = parseInt(response.data.system.total_notifications);
      const unreadNotifications = parseInt(response.data.system.unread_notifications);
      
      expect(totalNotifications).toBeGreaterThanOrEqual(0);
      expect(unreadNotifications).toBeGreaterThanOrEqual(0);
      expect(unreadNotifications).toBeLessThanOrEqual(totalNotifications);
      
    } catch (error) {
      console.error('Error in API boolean test:', error);
      throw error;
    }
  });

  // Test 4: Notification read/unread operations
  test('should correctly handle boolean operations in notification endpoints', async () => {
    // First, create a test user if needed
    // For this test, we'll directly test the database operations that were problematic
    
    // Insert a test notification
    const insertQuery = `
      INSERT INTO notifications (userId, title, message, type, read, timestamp)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    const testNotification = {
      userId: 'test-user-2',
      title: 'Test Read/Unread',
      message: 'Test message for read/unread operations',
      type: 'info',
      read: false, // Start with unread
      timestamp: new Date().toISOString()
    };
    
    try {
      const result = await dbClient.query(insertQuery, [
        testNotification.userId,
        testNotification.title,
        testNotification.message,
        testNotification.type,
        testNotification.read,
        testNotification.timestamp
      ]);
      
      const notificationId = result.rows[0].id;
      
      // Test marking as read (this was previously using integer values)
      const markReadQuery = 'UPDATE notifications SET read = $1 WHERE id = $2';
      await dbClient.query(markReadQuery, [true, notificationId]); // Use boolean true, not integer 1
      
      // Verify it's marked as read
      const checkReadQuery = 'SELECT read FROM notifications WHERE id = $1';
      const checkResult = await dbClient.query(checkReadQuery, [notificationId]);
      expect(checkResult.rows[0].read).toBe(true);
      
      // Test marking as unread
      const markUnreadQuery = 'UPDATE notifications SET read = $1 WHERE id = $2';
      await dbClient.query(markUnreadQuery, [false, notificationId]); // Use boolean false, not integer 0
      
      // Verify it's marked as unread
      const checkUnreadResult = await dbClient.query(checkReadQuery, [notificationId]);
      expect(checkUnreadResult.rows[0].read).toBe(false);
      
      // Clean up
      const deleteQuery = 'DELETE FROM notifications WHERE id = $1';
      await dbClient.query(deleteQuery, [notificationId]);
      
    } catch (error) {
      console.error('Error in notification boolean operations test:', error);
      throw error;
    }
  });

  // Test 5: Verify all boolean columns in database schema
  test('should verify correct boolean column definitions in database schema', async () => {
    // Check that the notifications table has the correct boolean column definition
    const schemaQuery = `
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'notifications' AND column_name = 'read'
    `;
    
    try {
      const result = await dbClient.query(schemaQuery);
      expect(result.rows).toHaveLength(1);
      expect(result.rows[0].column_name).toBe('read');
      expect(result.rows[0].data_type).toBe('boolean');
      
    } catch (error) {
      console.error('Error in schema verification test:', error);
      throw error;
    }
  });

  // Test 6: Test boolean operations in analytics queries
  test('should correctly handle boolean columns in analytics queries', async () => {
    // Test the specific query that was failing in the stats endpoint
    const analyticsQuery = `
      SELECT 
        COUNT(*) as total_notifications,
        COUNT(CASE WHEN read = $1 THEN 1 END) as unread_notifications
      FROM notifications
    `;
    
    try {
      // This should work correctly with boolean parameter
      const result = await dbClient.query(analyticsQuery, [false]);
      expect(result.rows).toHaveLength(1);
      expect(typeof result.rows[0].total_notifications).toBe('string');
      expect(typeof result.rows[0].unread_notifications).toBe('string');
      
    } catch (error) {
      console.error('Error in analytics boolean test:', error);
      throw error;
    }
  });
});