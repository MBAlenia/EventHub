const { Client } = require('pg');

// Migration to add multi-site support
async function up(client) {
  try {
    // Create user_sites table to store user-site relationships
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_sites (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        site VARCHAR(50) NOT NULL,
        site_color VARCHAR(7),
        site_flag VARCHAR(10),
        is_primary BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(user_id, site)
      )
    `);
    
    console.log('Created user_sites table');
    
    // Check if user_sites table is empty before migrating data
    const countResult = await client.query('SELECT COUNT(*) FROM user_sites');
    const count = parseInt(countResult.rows[0].count);
    
    if (count === 0) {
      // Migrate existing users to the new structure
      // Get all users with site information
      const usersResult = await client.query(`
        SELECT id, site, sitecolor, siteflag 
        FROM users 
        WHERE site IS NOT NULL
      `);
      
      console.log(`Found ${usersResult.rows.length} users to migrate`);
      
      // Insert existing site data into user_sites table
      let migratedCount = 0;
      for (const user of usersResult.rows) {
        try {
          await client.query(`
            INSERT INTO user_sites (user_id, site, site_color, site_flag, is_primary)
            VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (user_id, site) DO NOTHING
          `, [user.id, user.site, user.sitecolor, user.siteflag, true]);
          migratedCount++;
        } catch (insertError) {
          console.error(`Error migrating user ${user.id}:`, insertError.message);
        }
      }
      
      console.log(`Migrated ${migratedCount} users to multi-site structure`);
    } else {
      console.log('User sites table already populated, skipping migration');
    }
    
    return true;
  } catch (error) {
    console.error('Error in multi-site migration:', error);
    return false;
  }
}

async function down(client) {
  try {
    // Drop user_sites table
    await client.query('DROP TABLE IF EXISTS user_sites');
    console.log('Dropped user_sites table');
    return true;
  } catch (error) {
    console.error('Error rolling back multi-site migration:', error);
    return false;
  }
}

module.exports = { up, down };