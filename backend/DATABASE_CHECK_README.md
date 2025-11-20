# Database Status Check Scripts

This directory contains scripts to check if the EventHub database is up to date and has all the required sample data.

## Files Included

1. `check_database_status.sql` - SQL script that performs comprehensive database checks
2. `run_database_check.sh` - Bash script for Linux/macOS users
3. `run_database_check.bat` - Batch script for Windows users

## What the Check Script Verifies

The database check script verifies:

1. All required tables exist:
   - users
   - events
   - proposals
   - notifications
   - notification_preferences
   - analytics
   - gamification
   - event_registrations
   - settings

2. Table structures are correct (column names and data types)

3. Sample data is present:
   - At least 3 sample users
   - Sample events
   - Sample notifications
   - Sample analytics data
   - Gamification data
   - Settings data

4. Overall database status summary

## How to Use

### Using pgAdmin Directly

1. Open pgAdmin
2. Connect to your PostgreSQL database
3. Open the `check_database_status.sql` file
4. Execute the SQL script
5. Review the results in the output panel

### Using the Shell Script (Linux/macOS)

1. Make the script executable:
   ```bash
   chmod +x run_database_check.sh
   ```

2. Run the script:
   ```bash
   ./run_database_check.sh
   ```

3. Review the output for PASS/FAIL results

### Using the Batch Script (Windows)

1. Run the batch file:
   ```cmd
   run_database_check.bat
   ```

2. Review the output for PASS/FAIL results

## Customizing Database Connection Parameters

### For Shell Script
You can customize the database connection parameters by setting environment variables before running the script:

```bash
export DB_HOST=your_host
export DB_PORT=your_port
export DB_NAME=your_database_name
export DB_USER=your_username
export DB_PASSWORD=your_password
./run_database_check.sh
```

### For Batch Script
Edit the batch file and modify these lines:
```batch
set DB_HOST=your_host
set DB_PORT=your_port
set DB_NAME=your_database_name
set DB_USER=your_username
set DB_PASSWORD=your_password
```

## Expected Output

The script will output detailed information about each check performed. Look for the "Database Status Summary" at the end to see the overall result:

- PASS: Database is up to date with all sample data
- FAIL: Database is missing some sample data or tables

If you see FAIL results, you may need to initialize your database with sample data or check that all required tables have been created.