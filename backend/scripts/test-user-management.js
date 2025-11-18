const axios = require('axios');

// Test user management functionality
async function testUserManagement() {
  try {
    console.log('🚀 Starting user management test...');
    
    // Login as admin
    console.log('\n1. Logging in as admin...');
    const loginResponse = await axios.post('http://localhost:5002/api/login', {
      email: 'admin@example.com',
      password: 'admin123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Admin login successful');
    
    // Get all users
    console.log('\n2. Fetching all users...');
    const usersResponse = await axios.get('http://localhost:5002/api/users', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log(`✅ Retrieved ${usersResponse.data.length} users`);
    
    // Create a new user
    console.log('\n3. Creating a new user...');
    const newUser = {
      name: 'Test User',
      email: 'test.user@example.com',
      password: 'test123',
      role: 'member',
      department: 'IT',
      position: 'Developer'
    };
    
    const createResponse = await axios.post('http://localhost:5002/api/users', newUser, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const createdUser = createResponse.data;
    console.log('✅ User created successfully');
    console.log(`   User ID: ${createdUser.id}`);
    console.log(`   Name: ${createdUser.name}`);
    console.log(`   Email: ${createdUser.email}`);
    
    // Update the user
    console.log('\n4. Updating the user...');
    const updatedUser = {
      name: 'Updated Test User',
      department: 'Engineering'
    };
    
    const updateResponse = await axios.put(`http://localhost:5002/api/users/${createdUser.id}`, updatedUser, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ User updated successfully');
    console.log(`   Updated name: ${updateResponse.data.name}`);
    console.log(`   Updated department: ${updateResponse.data.department}`);
    
    // Delete the user
    console.log('\n5. Deleting the user...');
    await axios.delete(`http://localhost:5002/api/users/${createdUser.id}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ User deleted successfully');
    
    console.log('\n🎉 All user management tests passed!');
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data?.error || error.message);
    
    if (error.response?.data?.details) {
      console.error('   Details:', error.response.data.details);
    }
  }
}

// Run the test
testUserManagement();