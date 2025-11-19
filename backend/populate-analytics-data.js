const { Client } = require('pg');
require('dotenv').config();

// Database configuration
const dbConfig = {
  host: 'localhost',
  port: 5432,
  database: 'eventhub',
  user: 'eventhub_user',
  password: 'eventhub_password',
};

// Create PostgreSQL client
const client = new Client(dbConfig);

// Sample analytics data
const sampleAnalytics = [
  {
    metricName: 'eventsThisYear',
    value: 24,
    description: 'Événements cette année'
  },
  {
    metricName: 'participantsThisYear',
    value: 142,
    description: 'Participants cette année'
  },
  {
    metricName: 'satisfactionRate',
    value: 89,
    description: 'Taux de satisfaction'
  },
  {
    metricName: 'activeUsers',
    value: 45,
    description: 'Utilisateurs actifs'
  },
  {
    metricName: 'proposalsSubmitted',
    value: 18,
    description: 'Propositions soumises'
  }
];

// Connect to database and insert sample analytics data
client.connect()
  .then(() => {
    console.log('Connected to the PostgreSQL database.');
    
    // Clear existing analytics data
    return client.query('DELETE FROM analytics')
      .then(() => console.log('Cleared existing analytics data.'));
  })
  .then(() => {
    // Insert sample analytics
    console.log('Inserting sample analytics data...');
    
    const insertPromises = sampleAnalytics.map(metric => {
      const insertAnalyticsQuery = `
        INSERT INTO analytics (metricName, value, description)
        VALUES ($1, $2, $3)
      `;
      
      const values = [
        metric.metricName,
        metric.value,
        metric.description
      ];
      
      return client.query(insertAnalyticsQuery, values)
        .then(() => console.log(`Analytics metric "${metric.metricName}" inserted successfully.`))
        .catch(err => console.error(`Error inserting analytics metric "${metric.metricName}":`, err.message));
    });
    
    return Promise.all(insertPromises);
  })
  .then(() => {
    console.log('All sample analytics data inserted successfully.');
    client.end();
  })
  .catch(err => {
    console.error('Error connecting to database:', err.message);
    client.end();
  });