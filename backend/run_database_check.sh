#!/bin/bash

# Database Check Script
# This script runs the database status check SQL file

# Database connection parameters
DB_HOST=${DB_HOST:-localhost}
DB_PORT=${DB_PORT:-5432}
DB_NAME=${DB_NAME:-eventhub}
DB_USER=${DB_USER:-eventhub_user}
DB_PASSWORD=${DB_PASSWORD:-eventhub_password}

# Export password for psql
export PGPASSWORD=$DB_PASSWORD

echo "Checking database status for EventHub application..."
echo "=================================================="

# Run the database check SQL script
psql -h $DB_HOST -p $DB_PORT -d $DB_NAME -U $DB_USER -f check_database_status.sql

# Check if the command was successful
if [ $? -eq 0 ]; then
    echo ""
    echo "Database check completed successfully."
else
    echo ""
    echo "Error: Database check failed."
    exit 1
fi