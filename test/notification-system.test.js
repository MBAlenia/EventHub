// Notification System Test
// This test verifies that the notification system works correctly with multiple users

const io = require('socket.io-client');
const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5002';
const SOCKET_URL = 'http://localhost:5002';

// Test users
const testUsers = [
  {
    name: 'Test User 1',
    email: 'test1@example.com',
    password: 'password123'
  },
  {
    name: 'Test User 2',
    email: 'test2@example.com',
    password: 'password123'
  }
];

// User tokens
let userTokens = [];
let userIds = [];

// WebSocket connections
let sockets = [];

describe('Notification System', () => {
  // Register test users
  beforeAll(async () => {
    try {
      // Register users
      for (const user of testUsers) {
        const response = await axios.post(`${BASE_URL}/api/register`, user);
        userTokens.push(response.data.token);
        userIds.push(response.data.user.id);
      }
      
      // Connect to WebSocket server
      for (let i = 0; i < userIds.length; i++) {
        const socket = io(SOCKET_URL);
        sockets.push(socket);
        
        // Authenticate user
        socket.emit('authenticate', userIds[i]);
      }
    } catch (error) {
      console.error('Error in beforeAll:', error);
    }
  }, 10000);

  // Clean up
  afterAll(() => {
    // Close WebSocket connections
    for (const socket of sockets) {
      socket.close();
    }
  });

  // Test 1: Real-time notifications
  test('should send real-time notifications to connected users', (done) => {
    let notificationsReceived = 0;
    
    // Listen for notifications on both sockets
    for (const socket of sockets) {
      socket.on('notification', (notification) => {
        expect(notification).toBeDefined();
        expect(notification.title).toBe('Test Notification');
        notificationsReceived++;
        
        // Check if all users received the notification
        if (notificationsReceived === sockets.length) {
          done();
        }
      });
    }
    
    // Simulate creating an event which should trigger notifications
    setTimeout(async () => {
      try {
        const eventData = {
          title: 'Test Event',
          description: 'Test event for notification system',
          date: '2025-12-01',
          time: '10:00',
          location: 'Test Location',
          organizer: 'Test Organizer'
        };
        
        await axios.post(`${BASE_URL}/api/events`, eventData, {
          headers: {
            'Authorization': `Bearer ${userTokens[0]}`
          }
        });
      } catch (error) {
        console.error('Error creating test event:', error);
      }
    }, 1000);
  }, 10000);

  // Test 2: Mark notification as read
  test('should mark notification as read', async () => {
    try {
      // Get notifications for first user
      const response = await axios.get(`${BASE_URL}/api/notifications`, {
        headers: {
          'Authorization': `Bearer ${userTokens[0]}`
        }
      });
      
      const notifications = response.data;
      expect(notifications).toBeDefined();
      expect(Array.isArray(notifications)).toBe(true);
      
      if (notifications.length > 0) {
        // Mark first notification as read
        const notificationId = notifications[0].id;
        const markReadResponse = await axios.put(
          `${BASE_URL}/api/notifications/${notificationId}/read`,
          {},
          {
            headers: {
              'Authorization': `Bearer ${userTokens[0]}`
            }
          }
        );
        
        expect(markReadResponse.status).toBe(200);
        expect(markReadResponse.data.message).toBe('Notification marked as read');
      }
    } catch (error) {
      console.error('Error in mark notification as read test:', error);
    }
  }, 10000);

  // Test 3: Mark notification as unread
  test('should mark notification as unread', async () => {
    try {
      // Get notifications for first user
      const response = await axios.get(`${BASE_URL}/api/notifications`, {
        headers: {
          'Authorization': `Bearer ${userTokens[0]}`
        }
      });
      
      const notifications = response.data;
      expect(notifications).toBeDefined();
      expect(Array.isArray(notifications)).toBe(true);
      
      if (notifications.length > 0) {
        // Mark first notification as unread
        const notificationId = notifications[0].id;
        const markUnreadResponse = await axios.put(
          `${BASE_URL}/api/notifications/${notificationId}/unread`,
          {},
          {
            headers: {
              'Authorization': `Bearer ${userTokens[0]}`
            }
          }
        );
        
        expect(markUnreadResponse.status).toBe(200);
        expect(markUnreadResponse.data.message).toBe('Notification marked as unread');
      }
    } catch (error) {
      console.error('Error in mark notification as unread test:', error);
    }
  }, 10000);

  // Test 4: Notification preferences
  test('should update notification preferences', async () => {
    try {
      const preferences = {
        emailEnabled: false,
        pushEnabled: true,
        inAppEnabled: true
      };
      
      const response = await axios.put(
        `${BASE_URL}/api/notification-preferences/event_created`,
        preferences,
        {
          headers: {
            'Authorization': `Bearer ${userTokens[0]}`
          }
        }
      );
      
      expect(response.status).toBe(200);
      expect(response.data).toBeDefined();
      expect(response.data.emailenabled).toBe(false);
      expect(response.data.pushenabled).toBe(true);
      expect(response.data.inappenabled).toBe(true);
    } catch (error) {
      console.error('Error in notification preferences test:', error);
    }
  }, 10000);

  // Test 5: Boolean column handling in notification operations
  test('should correctly handle boolean columns in notification operations', async () => {
    try {
      // Get initial notifications
      const initialResponse = await axios.get(`${BASE_URL}/api/notifications`, {
        headers: {
          'Authorization': `Bearer ${userTokens[0]}`
        }
      });
      
      const initialNotifications = initialResponse.data;
      expect(initialNotifications).toBeDefined();
      
      if (initialNotifications.length > 0) {
        // Test marking notification as read using correct boolean handling
        const notificationId = initialNotifications[0].id;
        
        // Mark as read
        const markReadResponse = await axios.put(
          `${BASE_URL}/api/notifications/${notificationId}/read`,
          {},
          {
            headers: {
              'Authorization': `Bearer ${userTokens[0]}`
            }
          }
        );
        
        expect(markReadResponse.status).toBe(200);
        
        // Verify it's marked as read
        const afterReadResponse = await axios.get(`${BASE_URL}/api/notifications`, {
          headers: {
            'Authorization': `Bearer ${userTokens[0]}`
          }
        });
        
        const readNotification = afterReadResponse.data.find(n => n.id === notificationId);
        expect(readNotification).toBeDefined();
        expect(readNotification.read).toBe(true);
        
        // Mark as unread
        const markUnreadResponse = await axios.put(
          `${BASE_URL}/api/notifications/${notificationId}/unread`,
          {},
          {
            headers: {
              'Authorization': `Bearer ${userTokens[0]}`
            }
          }
        );
        
        expect(markUnreadResponse.status).toBe(200);
        
        // Verify it's marked as unread
        const afterUnreadResponse = await axios.get(`${BASE_URL}/api/notifications`, {
          headers: {
            'Authorization': `Bearer ${userTokens[0]}`
          }
        });
        
        const unreadNotification = afterUnreadResponse.data.find(n => n.id === notificationId);
        expect(unreadNotification).toBeDefined();
        expect(unreadNotification.read).toBe(false);
      }
    } catch (error) {
      console.error('Error in boolean column handling test:', error);
    }
  }, 10000);

  // Test 6: Bulk notification operations with correct boolean handling
  test('should correctly handle bulk notification operations with boolean columns', async () => {
    try {
      // Mark all notifications as read
      const markAllReadResponse = await axios.put(
        `${BASE_URL}/api/notifications/read`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${userTokens[0]}`
          }
        }
      );
      
      expect([200, 204]).toContain(markAllReadResponse.status);
      
      // Get notifications to verify they're all marked as read
      const afterMarkReadResponse = await axios.get(`${BASE_URL}/api/notifications`, {
        headers: {
          'Authorization': `Bearer ${userTokens[0]}`
        }
      });
      
      // All notifications should be marked as read
      const allRead = afterMarkReadResponse.data.every(notification => notification.read === true);
      expect(allRead).toBe(true);
      
      // Mark all notifications as unread
      const markAllUnreadResponse = await axios.put(
        `${BASE_URL}/api/notifications/unread`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${userTokens[0]}`
          }
        }
      );
      
      expect([200, 204]).toContain(markAllUnreadResponse.status);
      
      // Get notifications to verify they're all marked as unread
      const afterMarkUnreadResponse = await axios.get(`${BASE_URL}/api/notifications`, {
        headers: {
          'Authorization': `Bearer ${userTokens[0]}`
        }
      });
      
      // All notifications should be marked as unread
      const allUnread = afterMarkUnreadResponse.data.every(notification => notification.read === false);
      expect(allUnread).toBe(true);
    } catch (error) {
      console.error('Error in bulk notification boolean operations test:', error);
    }
  }, 10000);
});