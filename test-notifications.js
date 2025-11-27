const https = require('https');
const http = require('http');

// Function to make HTTP requests
function makeRequest(url, options = {}, postData = null) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const lib = urlObj.protocol === 'https:' ? https : http;
    
    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: options.headers || {}
    };
    
    const req = lib.request(requestOptions, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({ status: res.statusCode, data: jsonData });
        } catch (e) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });
    
    req.on('error', (e) => {
      reject(e);
    });
    
    if (postData) {
      req.write(postData);
    }
    
    req.end();
  });
}

async function testNotifications() {
  try {
    console.log('Testing notifications endpoint...');
    
    // First, login to get a token
    console.log('Logging in...');
    const loginResponse = await makeRequest('http://localhost:5002/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      }
    }, JSON.stringify({
      email: 'jean.dupont@example.com',
      password: 'password123'
    }));

    console.log('Login response status:', loginResponse.status);
    console.log('Login response data:', loginResponse.data);

    if (loginResponse.status !== 200) {
      console.error('Login failed:', loginResponse.data);
      return;
    }

    const token = loginResponse.data.token;
    console.log('Token:', token);

    // Now test the notifications endpoint
    console.log('Creating notification...');
    const notificationResponse = await makeRequest('http://localhost:5002/api/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    }, JSON.stringify({
      userId: loginResponse.data.user.id,
      title: 'Test Notification',
      message: 'This is a test notification',
      type: 'info'
    }));

    console.log('Notification response status:', notificationResponse.status);
    console.log('Notification response data:', notificationResponse.data);

    if (notificationResponse.status !== 201) {
      console.error('Notification creation failed:', notificationResponse.data);
    } else {
      console.log('Notification created successfully:', notificationResponse.data);
    }
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testNotifications();