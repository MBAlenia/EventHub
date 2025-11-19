// Script to fetch and display events data
const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5002/api';
const TEST_USER = {
  email: 'jean.dupont@example.com',
  password: 'password123'
};

async function fetchEvents() {
  try {
    console.log('Fetching events data...\n');
    
    // 1. Login to get auth token
    console.log('1. Logging in...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, TEST_USER);
    const token = loginResponse.data.token;
    console.log('   ✓ Login successful\n');
    
    // 2. Get all events
    console.log('2. Fetching all events...');
    const eventsResponse = await axios.get(`${BASE_URL}/events`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log(`   ✓ Found ${eventsResponse.data.length} events\n`);
    
    // 3. Display event details
    console.log('Event details:');
    eventsResponse.data.forEach((event, index) => {
      console.log(`   ${index + 1}. ${event.title}`);
      console.log(`      Category: ${event.category || 'N/A'}`);
      console.log(`      Date: ${event.date || 'N/A'}`);
      console.log(`      Location: ${event.location || 'N/A'}`);
      console.log('');
    });
    
    // 4. Test search for "soirée"
    console.log('3. Testing search for "soirée"...');
    const searchResponse = await axios.get(`${BASE_URL}/events?search=soirée`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log(`   ✓ Search returned ${searchResponse.data.length} results\n`);
    
    // 5. Test category filter for "culture"
    console.log('4. Testing category filter for "culture"...');
    const categoryResponse = await axios.get(`${BASE_URL}/events?category=culture`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log(`   ✓ Category filter returned ${categoryResponse.data.length} results\n`);
    
  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
  }
}

// Run the script
fetchEvents();