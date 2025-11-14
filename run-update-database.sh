#!/bin/bash

# Script to update EventHub database with sample data
# This script executes the update-database.sql file against the PostgreSQL database

echo "Starting EventHub database update..."

# Check if psql is installed
if ! command -v psql &> /dev/null
then
    echo "psql could not be found. Please install PostgreSQL client tools."
    exit 1
fi

# Database connection parameters
DB_HOST=${DB_HOST:-localhost}
DB_PORT=${DB_PORT:-5432}
DB_NAME=${DB_NAME:-eventhub}
DB_USER=${DB_USER:-eventhub_user}
DB_PASSWORD=${DB_PASSWORD:-eventhub_password}

# Export password for psql
export PGPASSWORD=$DB_PASSWORD

# Execute the SQL file
echo "Executing update-database.sql..."
psql -h $DB_HOST -p $DB_PORT -d $DB_NAME -U $DB_USER -f update-database.sql

# Check if the command was successful
if [ $? -eq 0 ]; then
    echo "Database update completed successfully!"
else
    echo "Database update failed!"
    exit 1
fi

# Unset the password variable
unset PGPASSWORD

echo "EventHub database update finished."