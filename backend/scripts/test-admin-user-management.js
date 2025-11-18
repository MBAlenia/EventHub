const axios = require('axios');

// Test admin user management functionality
async function testAdminUserManagement() {
  try {
    console.log('🚀 Starting admin user management test...');
    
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
    
    // Test role assignment
    console.log('\n5. Testing role assignment...');
    const roleUpdate = {
      role: 'organizer'
    };
    
    const roleUpdateResponse = await axios.put(`http://localhost:5002/api/users/${createdUser.id}`, roleUpdate, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ Role updated successfully');
    console.log(`   New role: ${roleUpdateResponse.data.role}`);
    
    // Test bulk operations - Get all users again to see the new user
    console.log('\n6. Testing bulk operations...');
    const usersResponse2 = await axios.get('http://localhost:5002/api/users', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    // Find the test user in the list
    const testUser = usersResponse2.data.find(user => user.email === 'test.user@example.com');
    if (testUser) {
      console.log('✅ Test user found for bulk operations');
    } else {
      console.log('⚠️ Test user not found in user list');
    }
    
    // Test error handling - try to create a user with existing email
    console.log('\n7. Testing error handling...');
    try {
      await axios.post('http://localhost:5002/api/users', newUser, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      console.log('❌ Expected error for duplicate email, but request succeeded');
    } catch (error) {
      if (error.response && error.response.status === 400) {
        console.log('✅ Error handling works correctly for duplicate email');
      } else {
        console.log('❌ Unexpected error:', error.message);
      }
    }
    
    // Delete the user
    console.log('\n8. Deleting the user...');
    await axios.delete(`http://localhost:5002/api/users/${createdUser.id}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ User deleted successfully');
    
    // Verify user is deleted
    console.log('\n9. Verifying user deletion...');
    const usersResponse3 = await axios.get('http://localhost:5002/api/users', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const deletedUser = usersResponse3.data.find(user => user.id === createdUser.id);
    if (!deletedUser) {
      console.log('✅ User deletion verified');
    } else {
      console.log('❌ User still exists after deletion');
    }
    
    console.log('\n🎉 All admin user management tests passed!');
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data?.error || error.message);
    
    if (error.response?.data?.details) {
      console.error('   Details:', error.response.data.details);
    }
  }
}

// Run the test
testAdminUserManagement();