// TNR - Test Not Reproducible: Boolean Column Comparison
// This test ensures that the previously identified issue with boolean column comparison 
// in PostgreSQL queries does not reoccur

const { Client } = require('pg');

// Configuration for direct database access
const dbConfig = {
  host: 'localhost',
  port: 5432,
  database: 'eventhub',
  user: 'eventhub_user',
  password: 'eventhub_password',
};

// Create PostgreSQL client for testing
const dbClient = new Client(dbConfig);

describe('TNR: Boolean Column Comparison Issue', () => {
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

  // TNR Test 1: Ensure boolean column comparisons work correctly
  test('[TNR] should correctly handle boolean column comparisons without operator errors', async () => {
    // This test validates that boolean columns can be properly compared using boolean values
    
    // Insert test data
    const insertQuery = `
      INSERT INTO notifications (userId, title, message, type, read, timestamp)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    const testData = {
      userId: 'tnr-test-user',
      title: 'TNR Test Notification',
      message: 'Testing boolean column comparisons',
      type: 'info',
      read: false,
      timestamp: new Date().toISOString()
    };
    
    try {
      const result = await dbClient.query(insertQuery, [
        testData.userId,
        testData.title,
        testData.message,
        testData.type,
        testData.read,
        testData.timestamp
      ]);
      
      expect(result.rows).toHaveLength(1);
      expect(result.rows[0].read).toBe(false);
      
      // Test various boolean comparisons that should work
      const queriesToTest = [
        // Test with boolean false
        {
          query: 'SELECT * FROM notifications WHERE userId = $1 AND read = $2',
          params: [testData.userId, false],
          description: 'Boolean false comparison'
        },
        // Test with boolean true
        {
          query: 'SELECT * FROM notifications WHERE userId = $1 AND read = $2',
          params: [testData.userId, true],
          description: 'Boolean true comparison'
        },
        // Test with CASE statement using boolean
        {
          query: 'SELECT COUNT(CASE WHEN read = $1 THEN 1 END) as count FROM notifications WHERE userId = $2',
          params: [false, testData.userId],
          description: 'CASE statement with boolean false'
        },
        {
          query: 'SELECT COUNT(CASE WHEN read = $1 THEN 1 END) as count FROM notifications WHERE userId = $2',
          params: [true, testData.userId],
          description: 'CASE statement with boolean true'
        }
      ];
      
      // Execute all queries - they should all succeed without errors
      for (const testQuery of queriesToTest) {
        const queryResult = await dbClient.query(testQuery.query, testQuery.params);
        expect(queryResult).toBeDefined();
        expect(queryResult.rows).toBeDefined();
      }
      
      // Clean up test data
      const deleteQuery = 'DELETE FROM notifications WHERE id = $1';
      await dbClient.query(deleteQuery, [result.rows[0].id]);
      
    } catch (error) {
      console.error('Error in TNR boolean comparison test:', error);
      throw error;
    }
  });

  // TNR Test 2: Ensure integer comparisons with boolean columns fail appropriately
  test('[TNR] should detect and reject incorrect integer comparisons with boolean columns', async () => {
    // This test validates that using integers (0, 1) instead of booleans (false, true) 
    // with boolean columns produces appropriate errors
    
    const invalidQueries = [
      {
        query: 'SELECT * FROM notifications WHERE read = $1',
        param: 0,
        description: 'Integer 0 comparison with boolean column'
      },
      {
        query: 'SELECT * FROM notifications WHERE read = $1',
        param: 1,
        description: 'Integer 1 comparison with boolean column'
      },
      {
        query: 'SELECT COUNT(CASE WHEN read = $1 THEN 1 END) as count FROM notifications',
        param: 0,
        description: 'Integer 0 in CASE statement with boolean column'
      },
      {
        query: 'SELECT COUNT(CASE WHEN read = $1 THEN 1 END) as count FROM notifications',
        param: 1,
        description: 'Integer 1 in CASE statement with boolean column'
      }
    ];
    
    // All of these should fail with the specific error we're trying to prevent
    for (const invalidQuery of invalidQueries) {
      await expect(dbClient.query(invalidQuery.query, [invalidQuery.param]))
        .rejects
        .toThrow(/operator does not exist: boolean = integer/);
    }
  });

  // TNR Test 3: Validate the specific query that caused the original issue
  test('[TNR] should validate the specific analytics query that caused the original error', async () => {
    // This test specifically targets the query that was failing in the /api/settings/stats endpoint
    
    // The problematic query was:
    // SELECT 
    //   COUNT(*) as total_notifications,
    //   COUNT(CASE WHEN read = 0 THEN 1 END) as unread_notifications  <-- This was wrong
    // FROM notifications
    
    // The correct query should use boolean values:
    const correctQuery = `
      SELECT 
        COUNT(*) as total_notifications,
        COUNT(CASE WHEN read = $1 THEN 1 END) as unread_notifications
      FROM notifications
    `;
    
    // This should work correctly with boolean parameter
    const result = await dbClient.query(correctQuery, [false]);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]).toHaveProperty('total_notifications');
    expect(result.rows[0]).toHaveProperty('unread_notifications');
    
    // The incorrect query should fail:
    const incorrectQuery = `
      SELECT 
        COUNT(*) as total_notifications,
        COUNT(CASE WHEN read = 0 THEN 1 END) as unread_notifications
      FROM notifications
    `;
    
    // This should fail with the specific error
    await expect(dbClient.query(incorrectQuery))
      .rejects
      .toThrow(/operator does not exist: boolean = integer/);
  });

  // TNR Test 4: Ensure all notification-related boolean operations work correctly
  test('[TNR] should validate all notification-related boolean operations', async () => {
    // This test ensures that all the notification-related operations that were fixed
    // continue to work correctly with boolean values
    
    // Insert test notification
    const insertResult = await dbClient.query(
      'INSERT INTO notifications (userId, title, message, type, read, timestamp) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      ['tnr-test-user-2', 'Test', 'Message', 'info', false, new Date().toISOString()]
    );
    
    const notificationId = insertResult.rows[0].id;
    
    // Test all the operations that were previously using integers
    const operations = [
      // Mark as read (was using read = 1)
      {
        query: 'UPDATE notifications SET read = $1 WHERE id = $2',
        params: [true, notificationId], // Now using boolean true
        description: 'Mark notification as read with boolean'
      },
      // Mark as unread (was using read = 0)
      {
        query: 'UPDATE notifications SET read = $1 WHERE id = $2',
        params: [false, notificationId], // Now using boolean false
        description: 'Mark notification as unread with boolean'
      },
      // Update all notifications for user (was using read = 1)
      {
        query: 'UPDATE notifications SET read = $1 WHERE userId = $2',
        params: [true, 'tnr-test-user-2'], // Now using boolean true
        description: 'Mark all user notifications as read with boolean'
      }
    ];
    
    // All operations should succeed without errors
    for (const operation of operations) {
      const opResult = await dbClient.query(operation.query, operation.params);
      expect(opResult).toBeDefined();
    }
    
    // Clean up
    await dbClient.query('DELETE FROM notifications WHERE id = $1', [notificationId]);
  });
});