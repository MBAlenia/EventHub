# EventHub Database Cleanup and Documentation

This document explains the database cleanup and documentation efforts for the EventHub application.

## Files Created

### 1. DATABASE_SCHEMA.md
Complete documentation of the current EventHub database schema including:
- All tables with their columns and data types
- Primary keys, foreign keys, and unique constraints
- Relationships between tables
- Notes on the multi-site architecture

### 2. CORE_DATABASE_SCHEMA.md
Simplified version of the database schema focusing on essential functionality:
- Core tables needed for basic event management
- Essential columns for each table
- Core relationships between tables
- Explanation of removed tables/columns
- Benefits and use cases for this simplified schema

### 3. backend/db/cleanup_script.js
Database cleanup script that helps maintain database health by:
- Removing orphaned records
- Cleaning up old notifications
- Removing duplicate entries
- Optimizing table structures

### 4. backend/db/schema_validator.js
Database schema validation script that ensures:
- All required tables exist
- All required columns exist with correct types
- All required constraints are in place
- Schema consistency is maintained

## Purpose of Cleanup

The database cleanup and documentation serves several purposes:

1. **Better Understanding**: Clear documentation helps developers understand the database structure
2. **Maintainability**: Simplified schema documentation makes maintenance easier
3. **Data Integrity**: Cleanup scripts help maintain data quality
4. **Performance**: Removing orphaned data improves query performance
5. **Consistency**: Schema validation ensures the database structure remains correct

## Running the Scripts

### Database Cleanup
```bash
cd backend/db
node cleanup_script.js
```

### Schema Validation
```bash
cd backend/db
node schema_validator.js
```

## Benefits

1. **Improved Documentation**: Clear, up-to-date documentation of the database structure
2. **Data Quality**: Regular cleanup maintains data integrity and removes obsolete records
3. **Performance**: Clean database with no orphaned records performs better
4. **Maintainability**: Simplified schema documentation makes the system easier to understand
5. **Validation**: Automated schema validation ensures consistency

## Recommendations

1. **Regular Cleanup**: Run the cleanup script periodically (e.g., weekly or monthly)
2. **Schema Validation**: Run the schema validation script after database migrations
3. **Documentation Updates**: Keep the documentation updated when making schema changes
4. **Backup Before Cleanup**: Always backup the database before running cleanup scripts
5. **Monitor Results**: Review the output of cleanup scripts to ensure they're working correctly

## Core vs Full Schema

The documentation provides both:
- **Full Schema** (`DATABASE_SCHEMA.md`): Complete documentation of all tables and columns
- **Core Schema** (`CORE_DATABASE_SCHEMA.md`): Simplified version focusing on essential functionality

Use the full schema for production environments and the core schema for learning, MVP development, or simplified implementations.

## Multi-Site Support

The EventHub database is designed with multi-site support in mind:
- Users can belong to multiple sites through the `user_sites` table
- Events and proposals are associated with specific sites
- Site information is stored consistently across relevant tables
- Site-specific access control is supported through this structure

This design allows the application to serve users from different geographical locations or organizational units while maintaining data separation where needed.