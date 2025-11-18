// Script to test notification system with multiple users
const io = require('socket.io-client');
const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5002';
const SOCKET_URL = 'http://localhost:5002';

// Test users
const testUsers = [
  {
    name: 'Alice Dupont',
    email: 'alice.dupont@example.com',
    password: 'password123'
  },
  {
    name: 'Bob Martin',
    email: 'bob.martin@example.com',
    password: 'password123'
  }
];

// User tokens and IDs
let userTokens = [];
let userIds = [];

// WebSocket connections
let sockets = [];

async function registerUsers() {
  console.log('Registering test users...');
  
  try {
    for (const user of testUsers) {
      try {
        const response = await axios.post(`${BASE_URL}/api/register`, user);
        userTokens.push(response.data.token);
        userIds.push(response.data.user.id);
        console.log(`Registered ${user.name} with ID: ${response.data.user.id}`);
      } catch (error) {
        if (error.response && error.response.status === 400) {
          console.log(`${user.name} already exists, logging in instead...`);
          // User already exists, try to login
          const loginResponse = await axios.post(`${BASE_URL}/api/login`, {
            email: user.email,
            password: user.password
          });
          userTokens.push(loginResponse.data.token);
          userIds.push(loginResponse.data.user.id);
          console.log(`Logged in ${user.name} with ID: ${loginResponse.data.user.id}`);
        } else {
          throw error;
        }
      }
    }
  } catch (error) {
    console.error('Error registering users:', error.message);
  }
}

function connectToWebSocket() {
  console.log('Connecting to WebSocket server...');
  
  for (let i = 0; i < userIds.length; i++) {
    const socket = io(SOCKET_URL);
    sockets.push(socket);
    
    // Handle connection
    socket.on('connect', () => {
      console.log(`User ${testUsers[i].name} connected to WebSocket with socket ID: ${socket.id}`);
      
      // Authenticate user
      socket.emit('authenticate', userIds[i]);
      console.log(`User ${testUsers[i].name} authenticated`);
    });
    
    // Handle notifications
    socket.on('notification', (notification) => {
      console.log(`🔔 ${testUsers[i].name} received notification: ${notification.title}`);
      console.log(`   Message: ${notification.message}`);
      console.log(`   Type: ${notification.type}`);
    });
    
    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User ${testUsers[i].name} disconnected from WebSocket`);
    });
    
    // Handle connection errors
    socket.on('connect_error', (error) => {
      console.error(`Connection error for ${testUsers[i].name}:`, error.message);
    });
  }
}

async function createTestEvent() {
  console.log('Creating test event...');
  
  try {
    const eventData = {
      title: 'Test Event for Notifications',
      description: 'This is a test event to verify the notification system',
      date: '2025-12-01',
      time: '14:00',
      location: 'Test Location',
      organizer: 'Test Organizer',
      maxParticipants: 10
    };
    
    const response = await axios.post(`${BASE_URL}/api/events`, eventData, {
      headers: {
        'Authorization': `Bearer ${userTokens[0]}`
      }
    });
    
    console.log('✅ Test event created successfully');
    console.log(`Event ID: ${response.data.id}`);
    console.log(`Event title: ${response.data.title}`);
    
    return response.data;
  } catch (error) {
    console.error('Error creating test event:', error.message);
  }
}

async function createTestProposal() {
  console.log('Creating test proposal...');
  
  try {
    const proposalData = {
      title: 'Test Proposal for Notifications',
      description: 'This is a test proposal to verify the notification system',
      justification: 'This proposal is for testing purposes',
      estimatedBudget: 100,
      proposedDates: '2025-12-15 to 2025-12-17',
      targetParticipants: 20
    };
    
    const response = await axios.post(`${BASE_URL}/api/proposals`, proposalData, {
      headers: {
        'Authorization': `Bearer ${userTokens[1]}`
      }
    });
    
    console.log('✅ Test proposal created successfully');
    console.log(`Proposal ID: ${response.data.id}`);
    console.log(`Proposal title: ${response.data.title}`);
    
    return response.data;
  } catch (error) {
    console.error('Error creating test proposal:', error.message);
  }
}

async function testNotificationPreferences() {
  console.log('Testing notification preferences...');
  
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
    
    console.log('✅ Notification preferences updated successfully');
    console.log(`Email enabled: ${response.data.emailenabled}`);
    console.log(`Push enabled: ${response.data.pushenabled}`);
    console.log(`In-app enabled: ${response.data.inappenabled}`);
  } catch (error) {
    console.error('Error updating notification preferences:', error.message);
  }
}

async function main() {
  console.log('🚀 Starting notification system test...\n');
  
  // Register users
  await registerUsers();
  
  // Wait a bit for registration to complete
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Connect to WebSocket
  connectToWebSocket();
  
  // Wait for WebSocket connections to establish
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Create test event (should trigger notifications)
  await createTestEvent();
  
  // Wait to see notifications
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  // Create test proposal (should trigger notifications)
  await createTestProposal();
  
  // Wait to see notifications
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  // Test notification preferences
  await testNotificationPreferences();
  
  // Wait a bit
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  console.log('\n✅ Notification system test completed!');
  console.log('You should have seen notifications for both users in the console.');
  
  // Keep the script running to see real-time notifications
  console.log('\n📡 WebSocket connections are still active. Press Ctrl+C to exit.');
}

// Run the test
main().catch(error => {
  console.error('Test failed:', error);
});