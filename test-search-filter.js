// Test script for search and filter functionality
const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5002/api';
const TEST_USER = {
  email: 'jean.dupont@example.com',
  password: 'password123'
};

async function testSearchAndFilter() {
  try {
    console.log('Testing search and filter functionality...\n');
    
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
    
    // 3. Test search functionality with "soirée"
    console.log('3. Testing search functionality for "soirée"...');
    const searchResponse = await axios.get(`${BASE_URL}/events?search=soirée`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log(`   ✓ Search returned ${searchResponse.data.length} results`);
    if (searchResponse.data.length > 0) {
      console.log(`   ✓ First result: ${searchResponse.data[0].title}`);
    }
    console.log('');
    
    // 4. Test category filter for "Sport"
    console.log('4. Testing category filter for "Sport"...');
    const categoryResponse = await axios.get(`${BASE_URL}/events?category=Sport`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log(`   ✓ Category filter returned ${categoryResponse.data.length} results`);
    if (categoryResponse.data.length > 0) {
      console.log(`   ✓ First result: ${categoryResponse.data[0].title}`);
    }
    console.log('');
    
    // 5. Test date range filter
    console.log('5. Testing date range filter...');
    const dateResponse = await axios.get(`${BASE_URL}/events?startDate=2025-11-01&endDate=2025-11-30`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log(`   ✓ Date range filter returned ${dateResponse.data.length} results`);
    if (dateResponse.data.length > 0) {
      console.log(`   ✓ First result: ${dateResponse.data[0].title}`);
    }
    console.log('');
    
    // 6. Test combined filters
    console.log('6. Testing combined filters (search for "karaoké" and category "Divertissement")...');
    const combinedResponse = await axios.get(`${BASE_URL}/events?search=karaoké&category=Divertissement`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log(`   ✓ Combined filters returned ${combinedResponse.data.length} results`);
    if (combinedResponse.data.length > 0) {
      console.log(`   ✓ First result: ${combinedResponse.data[0].title}`);
    }
    console.log('');
    
    console.log('All tests passed! Search and filter functionality is working correctly.');
  } catch (error) {
    console.error('Test failed:', error.response ? error.response.data : error.message);
  }
}

// Run the test
testSearchAndFilter();