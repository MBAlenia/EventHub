// Test script for profile editing functionality
const fs = require('fs');

// Test data for profile update
const testProfileData = {
  name: 'Jean Dupont Updated',
  email: 'jean.dupont.updated@example.com',
  phone: '06 12 34 56 79',
  joinDate: '2020-01-15',
  location: 'Lyon',
  department: 'Marketing',
  position: 'Senior Manager',
  budgetPreference: 75,
  profileVisibility: 'members',
  contactSharing: true,
  participationHistory: true,
  language: 'fr' // Test language update
};

console.log('Profile Edit Test Script');
console.log('========================');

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
      console.log('Token:', data.token.substring(0, 20) + '...');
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

// Function to update user profile
async function updateProfile(token) {
  try {
    const response = await fetch('http://localhost:5002/api/user', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(testProfileData)
    });
    
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Profile update successful');
      console.log('Updated user data:', {
        name: data.name,
        email: data.email,
        phone: data.phone,
        department: data.department,
        position: data.position,
        language: data.language
      });
      return true;
    } else {
      console.log('❌ Profile update failed:', data.error);
      return false;
    }
  } catch (error) {
    console.log('❌ Profile update error:', error.message);
    return false;
  }
}

// Function to get current user data
async function getCurrentUser(token) {
  try {
    const response = await fetch('http://localhost:5002/api/user', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Current user data retrieved');
      console.log('Current user data:', {
        name: data.name,
        email: data.email,
        phone: data.phone,
        department: data.department,
        position: data.position,
        language: data.language
      });
      return data;
    } else {
      console.log('❌ Failed to get current user:', data.error);
      return null;
    }
  } catch (error) {
    console.log('❌ Error getting current user:', error.message);
    return null;
  }
}

// Main test function
async function runTest() {
  console.log('Starting profile edit test...\n');
  
  // Step 1: Login
  console.log('Step 1: Logging in...');
  const token = await login();
  
  if (!token) {
    console.log('Test failed: Could not login');
    return;
  }
  
  // Step 2: Get current user data
  console.log('\nStep 2: Getting current user data...');
  const currentUser = await getCurrentUser(token);
  
  if (!currentUser) {
    console.log('Test failed: Could not get current user data');
    return;
  }
  
  // Store original language for restoration
  const originalLanguage = currentUser.language || 'en';
  
  // Step 3: Update profile
  console.log('\nStep 3: Updating profile...');
  const updateSuccess = await updateProfile(token);
  
  if (!updateSuccess) {
    console.log('Test failed: Could not update profile');
    return;
  }
  
  // Step 4: Verify updated data
  console.log('\nStep 4: Verifying updated data...');
  const updatedUser = await getCurrentUser(token);
  
  if (!updatedUser) {
    console.log('Test failed: Could not get updated user data');
    return;
  }
  
  // Check if data was updated correctly
  let allFieldsMatch = true;
  
  for (const [key, value] of Object.entries(testProfileData)) {
    // Handle field name differences between frontend and backend
    const backendKey = key === 'joinDate' ? 'joindate' : 
                      key === 'budgetPreference' ? 'budgetpreference' :
                      key === 'profileVisibility' ? 'profilevisibility' :
                      key === 'contactSharing' ? 'contactsharing' :
                      key === 'participationHistory' ? 'participationhistory' : key;
    
    if (String(updatedUser[backendKey]) !== String(value)) {
      console.log(`❌ Field mismatch - ${key}: expected "${value}", got "${updatedUser[backendKey]}"`);
      allFieldsMatch = false;
    }
  }
  
  if (allFieldsMatch) {
    console.log('✅ All fields updated correctly');
  }
  
  // Step 5: Restore original data (optional)
  console.log('\nStep 5: Restoring original data...');
  const originalData = {
    name: 'Jean Dupont',
    email: 'jean.dupont@example.com',
    phone: '06 12 34 56 78',
    joinDate: '2020-01-15',
    location: 'Paris',
    department: 'Marketing',
    position: 'Manager',
    budgetPreference: 50,
    profileVisibility: 'members',
    contactSharing: true,
    participationHistory: true,
    language: originalLanguage // Restore original language
  };
  
  try {
    const response = await fetch('http://localhost:5002/api/user', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(originalData)
    });
    
    if (response.ok) {
      console.log('✅ Original data restored');
    } else {
      const data = await response.json();
      console.log('❌ Failed to restore original data:', data.error);
    }
  } catch (error) {
    console.log('❌ Error restoring original data:', error.message);
  }
  
  console.log('\nTest completed.');
}

// Run the test if this script is executed directly
if (require.main === module) {
  runTest().catch(console.error);
}