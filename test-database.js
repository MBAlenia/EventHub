const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Connect to the database
const dbPath = path.join(__dirname, 'eventhub.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    
    // Test querying users
    db.all('SELECT * FROM users', (err, users) => {
      if (err) {
        console.error('Error querying users:', err.message);
      } else {
        console.log('Users in database:');
        users.forEach(user => {
          console.log(`- ${user.name} (${user.email}) - Role: ${user.role}`);
        });
      }
    });
    
    // Test querying events
    db.all('SELECT * FROM events', (err, events) => {
      if (err) {
        console.error('Error querying events:', err.message);
      } else {
        console.log('\nEvents in database:');
        events.forEach(event => {
          console.log(`- ${event.title} (${event.date}) - Status: ${event.status}`);
        });
      }
    });
    
    // Test querying proposals
    db.all('SELECT * FROM proposals', (err, proposals) => {
      if (err) {
        console.error('Error querying proposals:', err.message);
      } else {
        console.log('\nProposals in database:');
        proposals.forEach(proposal => {
          console.log(`- ${proposal.title} - Status: ${proposal.status}`);
        });
      }
      
      // Close the database connection
      db.close((err) => {
        if (err) {
          console.error('Error closing database:', err.message);
        } else {
          console.log('\nDatabase connection closed.');
        }
      });
    });
  }
});