// Script to verify that test files are syntactically correct
const fs = require('fs');
const path = require('path');

console.log('Verifying test files...');

const testFiles = [
  'boolean-column-validation.test.js',
  'tnr-boolean-column-comparison.test.js',
  'settings-stats-endpoint.test.js'
];

let allValid = true;

testFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  
  try {
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      console.log(`❌ File not found: ${file}`);
      allValid = false;
      return;
    }
    
    // Try to parse the file
    require(filePath);
    console.log(`✅ ${file} is syntactically correct`);
  } catch (error) {
    console.log(`❌ Error in ${file}: ${error.message}`);
    allValid = false;
  }
});

if (allValid) {
  console.log('\n🎉 All test files are syntactically correct!');
} else {
  console.log('\n⚠️  Some test files have errors.');
}

console.log('\nNote: This only verifies syntax, not functionality.');
console.log('To run the tests, use: npx jest <test-file-name>');