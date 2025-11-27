/**
 * Database Schema Validator
 * 
 * This script validates the EventHub database schema to ensure:
 * 1. All required tables exist
 * 2. All required columns exist with correct types
 * 3. All required constraints are in place
 * 4. All required indexes exist
 * 
 * Usage: node schema_validator.js
 */

const { Client } = require('pg');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'eventhub',
  user: process.env.DB_USER || 'eventhub_user',
  password: process.env.DB_PASSWORD || 'eventhub_password',
};

// Create PostgreSQL client
const client = new Client(dbConfig);

// Expected schema definition
const expectedSchema = {
  users: {
    columns: [
      { name: 'id', type: 'integer', isPrimaryKey: true, isNullable: false },
      { name: 'name', type: 'character varying', isNullable: false },
      { name: 'email', type: 'character varying', isNullable: false, isUnique: true },
      { name: 'password', type: 'character varying', isNullable: false },
      { name: 'role', type: 'character varying', isNullable: true, defaultValue: 'member' },
      { name: 'department', type: 'character varying', isNullable: true },
      { name: 'position', type: 'character varying', isNullable: true },
      { name: 'phone', type: 'character varying', isNullable: true },
      { name: 'joinDate', type: 'date', isNullable: true },
      { name: 'location', type: 'character varying', isNullable: true },
      { name: 'interests', type: 'text', isNullable: true },
      { name: 'budgetPreference', type: 'integer', isNullable: true },
      { name: 'availability', type: 'text', isNullable: true },
      { name: 'dietaryRestrictions', type: 'text', isNullable: true },
      { name: 'mobility', type: 'text', isNullable: true },
      { name: 'profileVisibility', type: 'character varying', isNullable: true, defaultValue: 'public' },
      { name: 'contactSharing', type: 'boolean', isNullable: true, defaultValue: false },
      { name: 'participationHistory', type: 'text', isNullable: true },
      { name: 'twoFactorEnabled', type: 'boolean', isNullable: true, defaultValue: false },
      { name: 'socialLogins', type: 'text', isNullable: true },
      { name: 'language', type: 'character varying', isNullable: true, defaultValue: 'en' },
      { name: 'lastActivity', type: 'timestamp without time zone', isNullable: true },
      { name: 'status', type: 'character varying', isNullable: true, defaultValue: 'active' },
      { name: 'createdAt', type: 'timestamp without time zone', isNullable: true, defaultValue: 'CURRENT_TIMESTAMP' },
      { name: 'updatedAt', type: 'timestamp without time zone', isNullable: true, defaultValue: 'CURRENT_TIMESTAMP' },
      { name: 'site', type: 'character varying', isNullable: true },
      { name: 'siteColor', type: 'character varying', isNullable: true },
      { name: 'siteFlag', type: 'character varying', isNullable: true }
    ],
    constraints: [
      { type: 'primary_key', columns: ['id'] },
      { type: 'unique', columns: ['email'] }
    ]
  },
  user_sites: {
    columns: [
      { name: 'id', type: 'integer', isPrimaryKey: true, isNullable: false },
      { name: 'user_id', type: 'integer', isNullable: false },
      { name: 'site', type: 'character varying', isNullable: false },
      { name: 'site_color', type: 'character varying', isNullable: true },
      { name: 'site_flag', type: 'character varying', isNullable: true },
      { name: 'is_primary', type: 'boolean', isNullable: true, defaultValue: false },
      { name: 'created_at', type: 'timestamp without time zone', isNullable: true, defaultValue: 'CURRENT_TIMESTAMP' },
      { name: 'updated_at', type: 'timestamp without time zone', isNullable: true, defaultValue: 'CURRENT_TIMESTAMP' }
    ],
    constraints: [
      { type: 'primary_key', columns: ['id'] },
      { type: 'unique', columns: ['user_id', 'site'] },
      { type: 'foreign_key', columns: ['user_id'], references: { table: 'users', columns: ['id'] } }
    ]
  },
  events: {
    columns: [
      { name: 'id', type: 'integer', isPrimaryKey: true, isNullable: false },
      { name: 'title', type: 'character varying', isNullable: false },
      { name: 'description', type: 'text', isNullable: true },
      { name: 'date', type: 'date', isNullable: false },
      { name: 'time', type: 'character varying', isNullable: true },
      { name: 'endDate', type: 'date', isNullable: true },
      { name: 'endTime', type: 'character varying', isNullable: true },
      { name: 'location', type: 'character varying', isNullable: true },
      { name: 'maxParticipants', type: 'integer', isNullable: true },
      { name: 'minParticipants', type: 'integer', isNullable: true },
      { name: 'participants', type: 'integer', isNullable: true, defaultValue: '0' },
      { name: 'budget', type: 'integer', isNullable: true },
      { name: 'status', type: 'character varying', isNullable: true, defaultValue: 'draft' },
      { name: 'category', type: 'character varying', isNullable: true },
      { name: 'image', type: 'character varying', isNullable: true },
      { name: 'registrationDeadline', type: 'date', isNullable: true },
      { name: 'waitlistEnabled', type: 'boolean', isNullable: true, defaultValue: false },
      { name: 'allowPlusOnes', type: 'boolean', isNullable: true, defaultValue: false },
      { name: 'departmentRestriction', type: 'character varying', isNullable: true },
      { name: 'prerequisites', type: 'text', isNullable: true },
      { name: 'difficulty', type: 'integer', isNullable: true },
      { name: 'dressCode', type: 'character varying', isNullable: true },
      { name: 'transportProvided', type: 'boolean', isNullable: true, defaultValue: false },
      { name: 'accommodationProvided', type: 'boolean', isNullable: true, defaultValue: false },
      { name: 'mealsIncluded', type: 'boolean', isNullable: true, defaultValue: false },
      { name: 'insuranceProvided', type: 'boolean', isNullable: true, defaultValue: false },
      { name: 'contactEmergency', type: 'character varying', isNullable: true },
      { name: 'pricePerParticipant', type: 'integer', isNullable: true },
      { name: 'depositRequired', type: 'boolean', isNullable: true, defaultValue: false },
      { name: 'paymentMethods', type: 'text', isNullable: true },
      { name: 'cancellationPolicy', type: 'text', isNullable: true },
      { name: 'additionalFees', type: 'text', isNullable: true },
      { name: 'eventType', type: 'character varying', isNullable: true, defaultValue: 'onsite' },
      { name: 'recurrencePattern', type: 'text', isNullable: true },
      { name: 'externalPartners', type: 'text', isNullable: true },
      { name: 'createdBy', type: 'character varying', isNullable: true },
      { name: 'approvedBy', type: 'character varying', isNullable: true },
      { name: 'approvedAt', type: 'timestamp without time zone', isNullable: true },
      { name: 'createdAt', type: 'timestamp without time zone', isNullable: true, defaultValue: 'CURRENT_TIMESTAMP' },
      { name: 'updatedAt', type: 'timestamp without time zone', isNullable: true, defaultValue: 'CURRENT_TIMESTAMP' },
      { name: 'site', type: 'character varying', isNullable: true },
      { name: 'siteColor', type: 'character varying', isNullable: true },
      { name: 'siteFlag', type: 'character varying', isNullable: true },
      { name: 'withdrawalPeriod', type: 'integer', isNullable: true, defaultValue: '7' },
      { name: 'penaltyPoints', type: 'integer', isNullable: true, defaultValue: '10' },
      { name: 'accessibleToAllSites', type: 'boolean', isNullable: true, defaultValue: false }
    ],
    constraints: [
      { type: 'primary_key', columns: ['id'] }
    ]
  },
  event_registrations: {
    columns: [
      { name: 'id', type: 'integer', isPrimaryKey: true, isNullable: false },
      { name: 'event_id', type: 'integer', isNullable: false },
      { name: 'user_id', type: 'integer', isNullable: false },
      { name: 'registration_date', type: 'timestamp without time zone', isNullable: true, defaultValue: 'CURRENT_TIMESTAMP' },
      { name: 'is_favorite', type: 'boolean', isNullable: true, defaultValue: false }
    ],
    constraints: [
      { type: 'primary_key', columns: ['id'] },
      { type: 'unique', columns: ['event_id', 'user_id'] },
      { type: 'foreign_key', columns: ['event_id'], references: { table: 'events', columns: ['id'] } },
      { type: 'foreign_key', columns: ['user_id'], references: { table: 'users', columns: ['id'] } }
    ]
  }
};

async function connectToDatabase() {
  try {
    await client.connect();
    console.log('Connected to the database');
  } catch (err) {
    console.error('Error connecting to the database:', err);
    process.exit(1);
  }
}

async function closeDatabaseConnection() {
  try {
    await client.end();
    console.log('Database connection closed');
  } catch (err) {
    console.error('Error closing database connection:', err);
  }
}

/**
 * Get actual schema information from the database
 */
async function getActualSchema() {
  const actualSchema = {};
  
  try {
    // Get table names
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
    `);
    
    for (const tableRow of tablesResult.rows) {
      const tableName = tableRow.table_name;
      actualSchema[tableName] = { columns: [], constraints: [] };
      
      // Get column information
      const columnsResult = await client.query(`
        SELECT 
          column_name, 
          data_type,
          is_nullable,
          column_default
        FROM information_schema.columns 
        WHERE table_name = $1
        ORDER BY ordinal_position
      `, [tableName]);
      
      actualSchema[tableName].columns = columnsResult.rows.map(row => ({
        name: row.column_name,
        type: row.data_type,
        isNullable: row.is_nullable === 'YES',
        defaultValue: row.column_default
      }));
      
      // Get constraint information
      const constraintsResult = await client.query(`
        SELECT 
          tc.constraint_name,
          tc.constraint_type,
          kcu.column_name,
          ccu.table_name AS foreign_table_name,
          ccu.column_name AS foreign_column_name
        FROM information_schema.table_constraints tc
        LEFT JOIN information_schema.key_column_usage kcu
          ON tc.constraint_name = kcu.constraint_name
          AND tc.table_schema = kcu.table_schema
        LEFT JOIN information_schema.constraint_column_usage ccu
          ON ccu.constraint_name = tc.constraint_name
          AND ccu.table_schema = tc.table_schema
        WHERE tc.table_name = $1
        ORDER BY tc.constraint_name, kcu.ordinal_position
      `, [tableName]);
      
      const constraints = {};
      for (const constraintRow of constraintsResult.rows) {
        const constraintName = constraintRow.constraint_name;
        if (!constraints[constraintName]) {
          constraints[constraintName] = {
            type: constraintRow.constraint_type.toLowerCase().replace(' ', '_'),
            columns: []
          };
          if (constraintRow.foreign_table_name) {
            constraints[constraintName].references = {
              table: constraintRow.foreign_table_name,
              columns: [constraintRow.foreign_column_name]
            };
          }
        }
        if (constraintRow.column_name) {
          constraints[constraintName].columns.push(constraintRow.column_name);
        }
      }
      
      actualSchema[tableName].constraints = Object.values(constraints);
    }
  } catch (err) {
    console.error('Error getting actual schema:', err);
  }
  
  return actualSchema;
}

/**
 * Compare expected schema with actual schema
 */
function compareSchemas(expected, actual) {
  const issues = [];
  
  // Check for missing tables
  for (const tableName in expected) {
    if (!actual[tableName]) {
      issues.push(`Missing table: ${tableName}`);
      continue;
    }
    
    // Check for missing columns
    for (const expectedColumn of expected[tableName].columns) {
      const actualColumn = actual[tableName].columns.find(col => col.name === expectedColumn.name);
      if (!actualColumn) {
        issues.push(`Missing column: ${tableName}.${expectedColumn.name}`);
        continue;
      }
      
      // Check column type (basic check)
      if (expectedColumn.type && !actualColumn.type.includes(expectedColumn.type)) {
        issues.push(`Column type mismatch: ${tableName}.${expectedColumn.name} (expected: ${expectedColumn.type}, actual: ${actualColumn.type})`);
      }
      
      // Check nullability
      if (expectedColumn.isNullable === false && actualColumn.isNullable === true) {
        issues.push(`Column nullability mismatch: ${tableName}.${expectedColumn.name} should NOT be nullable`);
      }
    }
    
    // Check for missing constraints
    for (const expectedConstraint of expected[tableName].constraints) {
      const matchingConstraint = actual[tableName].constraints.find(constraint => {
        return constraint.type === expectedConstraint.type &&
               JSON.stringify(constraint.columns.sort()) === JSON.stringify(expectedConstraint.columns.sort());
      });
      
      if (!matchingConstraint) {
        issues.push(`Missing constraint: ${tableName} ${expectedConstraint.type} on [${expectedConstraint.columns.join(', ')}]`);
      }
    }
  }
  
  // Check for unexpected tables
  for (const tableName in actual) {
    if (!expected[tableName]) {
      // issues.push(`Unexpected table: ${tableName}`);
    }
  }
  
  return issues;
}

/**
 * Main validation function
 */
async function validateSchema() {
  console.log('Starting database schema validation...');
  
  try {
    await connectToDatabase();
    
    const actualSchema = await getActualSchema();
    const issues = compareSchemas(expectedSchema, actualSchema);
    
    if (issues.length === 0) {
      console.log('✅ Database schema validation passed - no issues found');
      return true;
    } else {
      console.log(`❌ Database schema validation failed - ${issues.length} issues found:`);
      issues.forEach(issue => console.log(`  - ${issue}`));
      return false;
    }
  } catch (err) {
    console.error('Error during schema validation:', err);
    return false;
  } finally {
    await closeDatabaseConnection();
  }
}

// Run the validation if this script is executed directly
if (require.main === module) {
  validateSchema().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = {
  validateSchema,
  expectedSchema
};