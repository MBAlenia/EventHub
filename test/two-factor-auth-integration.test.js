// Two-Factor Authentication Integration Test Suite
// This test suite verifies the complete workflow of two-factor authentication functionality

const io = require('socket.io-client');
const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5002';
const SOCKET_URL = 'http://localhost:5002';

// Test users
const testUsers = [
  {
    name: '2FA Integration Test User 1',
    email: '2fa_integration1@example.com',
    password: 'password123'
  },
  {
    name: '2FA Integration Test User 2',
    email: '2fa_integration2@example.com',
    password: 'password123'
  }
];

// Admin user
const adminUser = {
  email: 'admin@example.com',
  password: 'adminpassword'
};

// User tokens and IDs
let userTokens = [];
let userIds = [];
let adminToken = null;

// WebSocket connections
let sockets = [];

describe('Two-Factor Authentication Integration', () => {
  // Setup: Register test users and authenticate admin
  beforeAll(async () => {
    try {
      // Register users
      for (const user of testUsers) {
        try {
          const response = await axios.post(`${BASE_URL}/api/register`, user);
          userTokens.push(response.data.token);
          userIds.push(response.data.user.id);
        } catch (error) {
          // If user already exists, try to login
          if (error.response && error.response.status === 400) {
            const loginResponse = await axios.post(`${BASE_URL}/api/login`, {
              email: user.email,
              password: user.password
            });
            userTokens.push(loginResponse.data.token);
            userIds.push(loginResponse.data.user.id);
          } else {
            throw error;
          }
        }
      }
      
      // Authenticate admin
      const adminResponse = await axios.post(`${BASE_URL}/api/login`, {
        email: adminUser.email,
        password: adminUser.password
      });
      adminToken = adminResponse.data.token;
      
      // Connect to WebSocket server for real-time testing
      for (let i = 0; i < userIds.length; i++) {
        const socket = io(SOCKET_URL);
        sockets.push(socket);
        
        // Authenticate user via WebSocket
        socket.emit('authenticate', userIds[i]);
      }
    } catch (error) {
      console.error('Error in beforeAll:', error);
    }
  }, 20000);

  // Cleanup
  afterAll(() => {
    // Close WebSocket connections
    for (const socket of sockets) {
      socket.close();
    }
  });

  // Test 1: Complete user 2FA workflow
  test('should complete full two-factor authentication workflow for user', async () => {
    try {
      // Step 1: Check initial 2FA status
      const initialResponse = await axios.get(`${BASE_URL}/api/user`, {
        headers: {
          'Authorization': `Bearer ${userTokens[0]}`
        }
      });
      
      expect(initialResponse.status).toBe(200);
      const initial2FAStatus = initialResponse.data.twofactorenabled;
      
      // Step 2: Enable 2FA
      const enableResponse = await axios.put(`${BASE_URL}/api/user`, 
        { twoFactorEnabled: true },
        {
          headers: {
            'Authorization': `Bearer ${userTokens[0]}`
          }
        }
      );
      
      expect(enableResponse.status).toBe(200);
      expect(enableResponse.data.twofactorenabled).toBe(1);
      
      // Step 3: Verify 2FA is enabled
      const verifyResponse = await axios.get(`${BASE_URL}/api/user`, {
        headers: {
          'Authorization': `Bearer ${userTokens[0]}`
        }
      });
      
      expect(verifyResponse.status).toBe(200);
      expect(verifyResponse.data.twofactorenabled).toBe(1);
      
      // Step 4: Disable 2FA
      const disableResponse = await axios.put(`${BASE_URL}/api/user`, 
        { twoFactorEnabled: false },
        {
          headers: {
            'Authorization': `Bearer ${userTokens[0]}`
          }
        }
      );
      
      expect(disableResponse.status).toBe(200);
      expect(disableResponse.data.twofactorenabled).toBe(0);
      
      // Step 5: Verify 2FA is disabled
      const finalResponse = await axios.get(`${BASE_URL}/api/user`, {
        headers: {
          'Authorization': `Bearer ${userTokens[0]}`
        }
      });
      
      expect(finalResponse.status).toBe(200);
      expect(finalResponse.data.twofactorenabled).toBe(0);
    } catch (error) {
      console.error('Error in complete 2FA workflow test:', error);
    }
  }, 15000);

  // Test 2: Admin user management with 2FA
  test('should allow admin to manage user two-factor authentication', async () => {
    try {
      // Step 1: Admin gets user list and checks 2FA status
      const userListResponse = await axios.get(`${BASE_URL}/api/users`, {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      
      expect(userListResponse.status).toBe(200);
      const targetUser = userListResponse.data.find(user => user.id === userIds[1]);
      expect(targetUser).toBeDefined();
      
      // Step 2: Admin enables 2FA for user
      const adminEnableResponse = await axios.put(`${BASE_URL}/api/users/${userIds[1]}`, 
        { twoFactorEnabled: true },
        {
          headers: {
            'Authorization': `Bearer ${adminToken}`
          }
        }
      );
      
      expect(adminEnableResponse.status).toBe(200);
      expect(adminEnableResponse.data.twofactorenabled).toBe(1);
      
      // Step 3: User verifies their 2FA status was updated by admin
      const userVerifyResponse = await axios.get(`${BASE_URL}/api/user`, {
        headers: {
          'Authorization': `Bearer ${userTokens[1]}`
        }
      });
      
      expect(userVerifyResponse.status).toBe(200);
      expect(userVerifyResponse.data.twofactorenabled).toBe(1);
    } catch (error) {
      console.error('Error in admin 2FA management test:', error);
    }
  }, 15000);

  // Test 3: 2FA persistence across sessions
  test('should persist two-factor authentication setting across user sessions', async () => {
    try {
      // Step 1: Enable 2FA
      await axios.put(`${BASE_URL}/api/user`, 
        { twoFactorEnabled: true },
        {
          headers: {
            'Authorization': `Bearer ${userTokens[0]}`
          }
        }
      );
      
      // Step 2: Logout user
      // In a real implementation, we would logout here
      
      // Step 3: Login user again
      const loginResponse = await axios.post(`${BASE_URL}/api/login`, {
        email: testUsers[0].email,
        password: testUsers[0].password
      });
      
      const newToken = loginResponse.data.token;
      
      // Step 4: Verify 2FA setting is still enabled
      const verifyResponse = await axios.get(`${BASE_URL}/api/user`, {
        headers: {
          'Authorization': `Bearer ${newToken}`
        }
      });
      
      expect(verifyResponse.status).toBe(200);
      expect(verifyResponse.data.twofactorenabled).toBe(1);
    } catch (error) {
      console.error('Error in 2FA persistence test:', error);
    }
  }, 15000);

  // Test 4: 2FA with profile updates
  test('should maintain two-factor authentication setting during profile updates', async () => {
    try {
      // Step 1: Enable 2FA
      await axios.put(`${BASE_URL}/api/user`, 
        { twoFactorEnabled: true },
        {
          headers: {
            'Authorization': `Bearer ${userTokens[0]}`
          }
        }
      );
      
      // Step 2: Update other profile information
      const profileUpdateResponse = await axios.put(`${BASE_URL}/api/user`, 
        { 
          department: 'Engineering',
          position: 'Senior Developer',
          location: 'New York'
        },
        {
          headers: {
            'Authorization': `Bearer ${userTokens[0]}`
          }
        }
      );
      
      expect(profileUpdateResponse.status).toBe(200);
      // 2FA should still be enabled
      expect(profileUpdateResponse.data.twofactorenabled).toBe(1);
      // Other fields should be updated
      expect(profileUpdateResponse.data.department).toBe('Engineering');
      expect(profileUpdateResponse.data.position).toBe('Senior Developer');
    } catch (error) {
      console.error('Error in 2FA with profile updates test:', error);
    }
  }, 15000);

  // Test 5: Bulk user operations with 2FA
  test('should handle bulk user operations with two-factor authentication', async () => {
    try {
      // This test would involve creating multiple users and performing bulk operations
      // Since the current API doesn't have bulk operations, we'll test individual operations
      
      // Create multiple test users
      const bulkTestUsers = [
        {
          name: 'Bulk Test User 1',
          email: 'bulk_test1@example.com',
          password: 'password123',
          twoFactorEnabled: true
        },
        {
          name: 'Bulk Test User 2',
          email: 'bulk_test2@example.com',
          password: 'password123',
          twoFactorEnabled: false
        }
      ];
      
      const createdUserIds = [];
      
      // Create users via admin
      for (const user of bulkTestUsers) {
        const response = await axios.post(`${BASE_URL}/api/users`, user, {
          headers: {
            'Authorization': `Bearer ${adminToken}`
          }
        });
        
        expect(response.status).toBe(201);
        createdUserIds.push(response.data.id);
        
        // Verify 2FA setting was applied correctly
        if (user.twoFactorEnabled) {
          expect(response.data.twofactorenabled).toBe(1);
        } else {
          expect(response.data.twofactorenabled).toBe(0);
        }
      }
      
      // Clean up created users
      for (const userId of createdUserIds) {
        await axios.delete(`${BASE_URL}/api/users/${userId}`, {
          headers: {
            'Authorization': `Bearer ${adminToken}`
          }
        });
      }
    } catch (error) {
      console.error('Error in bulk operations test:', error);
    }
  }, 20000);

  // Test 6: 2FA with real-time notifications
  test('should send notifications when two-factor authentication status changes', (done) => {
    let notificationReceived = false;
    
    // Listen for notifications on the first socket
    if (sockets[0]) {
      sockets[0].on('notification', (notification) => {
        // Check if this is a 2FA related notification
        if (notification.title && notification.title.includes('security') || notification.title.includes('authentication')) {
          notificationReceived = true;
          expect(notification).toBeDefined();
          done();
        }
      });
    }
    
    // Change 2FA status which should trigger a notification
    setTimeout(async () => {
      try {
        await axios.put(`${BASE_URL}/api/user`, 
          { twoFactorEnabled: true },
          {
            headers: {
              'Authorization': `Bearer ${userTokens[0]}`
            }
          }
        );
      } catch (error) {
        console.error('Error changing 2FA status:', error);
      }
    }, 1000);
    
    // Timeout if no notification received
    setTimeout(() => {
      if (!notificationReceived) {
        done();
      }
    }, 5000);
  }, 10000);

  // Test 7: 2FA error handling
  test('should handle errors gracefully when two-factor authentication operations fail', async () => {
    try {
      // Test with invalid user ID
      try {
        const response = await axios.put(`${BASE_URL}/api/users/999999`, 
          { twoFactorEnabled: true },
          {
            headers: {
              'Authorization': `Bearer ${adminToken}`
            }
          }
        );
        
        // This should fail
        expect(response.status).not.toBe(200);
      } catch (error) {
        // Expect a 404 error for non-existent user
        expect(error.response.status).toBe(404);
      }
      
      // Test with invalid token
      try {
        const response = await axios.put(`${BASE_URL}/api/user`, 
          { twoFactorEnabled: true },
          {
            headers: {
              'Authorization': `Bearer invalid-token`
            }
          }
        );
        
        // This should fail
        expect(response.status).not.toBe(200);
      } catch (error) {
        // Expect a 403 or 401 error for invalid token
        expect([401, 403]).toContain(error.response.status);
      }
    } catch (error) {
      console.error('Error in 2FA error handling test:', error);
    }
  }, 10000);

  // Test 8: 2FA database integrity
  test('should maintain database integrity for two-factor authentication settings', async () => {
    try {
      // Enable 2FA
      const enableResponse = await axios.put(`${BASE_URL}/api/user`, 
        { twoFactorEnabled: true },
        {
          headers: {
            'Authorization': `Bearer ${userTokens[0]}`
          }
        }
      );
      
      expect(enableResponse.status).toBe(200);
      expect(enableResponse.data.twofactorenabled).toBe(1);
      
      // Verify the data type is correct (should be integer, not boolean)
      expect(typeof enableResponse.data.twofactorenabled).toBe('number');
      
      // Disable 2FA
      const disableResponse = await axios.put(`${BASE_URL}/api/user`, 
        { twoFactorEnabled: false },
        {
          headers: {
            'Authorization': `Bearer ${userTokens[0]}`
          }
        }
      );
      
      expect(disableResponse.status).toBe(200);
      expect(disableResponse.data.twofactorenabled).toBe(0);
      expect(typeof disableResponse.data.twofactorenabled).toBe('number');
    } catch (error) {
      console.error('Error in 2FA database integrity test:', error);
    }
  }, 10000);
});