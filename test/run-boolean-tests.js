// Simple test runner for boolean column validation tests
const { spawn } = require('child_process');
const path = require('path');

console.log('Running boolean column validation tests...');

// Run the boolean column validation test
const test1 = spawn('npx', ['jest', 'boolean-column-validation.test.js', '--verbose'], {
  cwd: path.join(__dirname),
  stdio: 'inherit'
});

test1.on('close', (code) => {
  console.log(`Boolean column validation test exited with code ${code}`);
  
  // Run the TNR test
  const test2 = spawn('npx', ['jest', 'tnr-boolean-column-comparison.test.js', '--verbose'], {
    cwd: path.join(__dirname),
    stdio: 'inherit'
  });
  
  test2.on('close', (code) => {
    console.log(`TNR boolean column comparison test exited with code ${code}`);
    
    // Run the settings stats endpoint test
    const test3 = spawn('npx', ['jest', 'settings-stats-endpoint.test.js', '--verbose'], {
      cwd: path.join(__dirname),
      stdio: 'inherit'
    });
    
    test3.on('close', (code) => {
      console.log(`Settings stats endpoint test exited with code ${code}`);
      console.log('All tests completed!');
    });
  });
});