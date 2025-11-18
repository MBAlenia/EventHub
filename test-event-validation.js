// Test script for event creation form validation
const fs = require('fs');

console.log('Event Creation Form Validation Test Script');
console.log('========================================');

// Test data for event creation
const validEventData = {
  title: 'Test Event',
  description: 'This is a test event for validation',
  date: '2025-12-01',
  time: '14:00',
  endDate: '2025-12-01',
  endTime: '16:00',
  location: 'Test Location',
  maxParticipants: '50',
  minParticipants: '10',
  budget: '1000.00',
  category: 'professional',
  pricePerParticipant: '20.00',
  eventType: 'onsite'
};

const invalidEventData = {
  title: 'AB', // Too short
  description: 'This is a test event for validation',
  date: '', // Missing required field
  time: '', // Missing required field
  endDate: '2025-11-01', // Before start date
  endTime: '16:00',
  location: '', // Missing required field
  maxParticipants: '5', // Less than min
  minParticipants: '10',
  budget: '-100', // Negative value
  category: 'professional',
  pricePerParticipant: '-10', // Negative value
  eventType: 'onsite'
};

// Function to simulate login and get token
async function login() {
  try {
    const response = await fetch('http://localhost:5002/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'jean.dupont@example.com',
        password: 'password123'
      })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Login successful');
      return data.token;
    } else {
      console.log('❌ Login failed:', data.error);
      return null;
    }
  } catch (error) {
    console.log('❌ Login error:', error.message);
    return null;
  }
}

// Function to test valid event creation
async function testValidEventCreation(token) {
  try {
    const response = await fetch('http://localhost:5002/api/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(validEventData)
    });
    
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Valid event creation successful');
      return data.id;
    } else {
      console.log('❌ Valid event creation failed:', data.error);
      if (data.details) {
        console.log('Validation errors:', data.details);
      }
      return null;
    }
  } catch (error) {
    console.log('❌ Valid event creation error:', error.message);
    return null;
  }
}

// Function to test invalid event creation
async function testInvalidEventCreation(token) {
  try {
    const response = await fetch('http://localhost:5002/api/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(invalidEventData)
    });
    
    const data = await response.json();
    
    if (response.status === 400 && data.error === 'Validation failed') {
      console.log('✅ Invalid event validation working correctly');
      console.log('Validation errors detected:', data.details);
      return true;
    } else {
      console.log('❌ Invalid event validation failed:', data.error);
      return false;
    }
  } catch (error) {
    console.log('❌ Invalid event validation error:', error.message);
    return false;
  }
}

// Function to delete event (cleanup)
async function deleteEvent(token, eventId) {
  if (!eventId) return;
  
  try {
    // Note: We don't have a DELETE endpoint yet, so this is just for future use
    console.log('Event cleanup would happen here if DELETE endpoint existed');
  } catch (error) {
    console.log('Error during cleanup:', error.message);
  }
}

// Main test function
async function runTest() {
  console.log('Starting event creation validation test...\n');
  
  // Step 1: Login
  console.log('Step 1: Logging in...');
  const token = await login();
  
  if (!token) {
    console.log('Test failed: Could not login');
    return;
  }
  
  // Step 2: Test invalid event creation
  console.log('\nStep 2: Testing invalid event creation...');
  const invalidTestPassed = await testInvalidEventCreation(token);
  
  if (!invalidTestPassed) {
    console.log('Test failed: Invalid event validation not working correctly');
    return;
  }
  
  // Step 3: Test valid event creation
  console.log('\nStep 3: Testing valid event creation...');
  const eventId = await testValidEventCreation(token);
  
  if (!eventId) {
    console.log('Test failed: Valid event creation not working');
    return;
  }
  
  // Step 4: Cleanup
  console.log('\nStep 4: Cleaning up...');
  await deleteEvent(token, eventId);
  
  console.log('\n✅ All tests passed! Event creation form validation is working correctly.');
}

// Run the test
runTest().catch(console.error);