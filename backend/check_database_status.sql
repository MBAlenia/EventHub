-- Database Status Check Script
-- This script checks if the database is up to date and has all the example data

-- Check if all required tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('users', 'events', 'proposals', 'notifications', 'notification_preferences', 'analytics', 'gamification', 'event_registrations', 'settings')
ORDER BY table_name;

-- Check users table structure and data
SELECT 'users' as table_name, COUNT(*) as row_count FROM users;
SELECT 'users' as table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'users' 
ORDER BY ordinal_position;

-- Check events table structure and data
SELECT 'events' as table_name, COUNT(*) as row_count FROM events;
SELECT 'events' as table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'events' 
ORDER BY ordinal_position;

-- Check proposals table structure and data
SELECT 'proposals' as table_name, COUNT(*) as row_count FROM proposals;
SELECT 'proposals' as table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'proposals' 
ORDER BY ordinal_position;

-- Check notifications table structure and data
SELECT 'notifications' as table_name, COUNT(*) as row_count FROM notifications;
SELECT 'notifications' as table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'notifications' 
ORDER BY ordinal_position;

-- Check notification_preferences table structure and data
SELECT 'notification_preferences' as table_name, COUNT(*) as row_count FROM notification_preferences;
SELECT 'notification_preferences' as table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'notification_preferences' 
ORDER BY ordinal_position;

-- Check analytics table structure and data
SELECT 'analytics' as table_name, COUNT(*) as row_count FROM analytics;
SELECT 'analytics' as table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'analytics' 
ORDER BY ordinal_position;

-- Check gamification table structure and data
SELECT 'gamification' as table_name, COUNT(*) as row_count FROM gamification;
SELECT 'gamification' as table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'gamification' 
ORDER BY ordinal_position;

-- Check event_registrations table structure and data
SELECT 'event_registrations' as table_name, COUNT(*) as row_count FROM event_registrations;
SELECT 'event_registrations' as table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'event_registrations' 
ORDER BY ordinal_position;

-- Check settings table structure and data
SELECT 'settings' as table_name, COUNT(*) as row_count FROM settings;
SELECT 'settings' as table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'settings' 
ORDER BY ordinal_position;

-- Check for sample users
SELECT 'Sample Users Check' as check_name, 
       CASE 
           WHEN COUNT(*) >= 3 THEN 'PASS: Found ' || COUNT(*) || ' sample users'
           ELSE 'FAIL: Only found ' || COUNT(*) || ' users, expected at least 3'
       END as result
FROM users;

-- Check for sample events
SELECT 'Sample Events Check' as check_name, 
       CASE 
           WHEN COUNT(*) > 0 THEN 'PASS: Found ' || COUNT(*) || ' sample events'
           ELSE 'FAIL: No events found'
       END as result
FROM events;

-- Check for sample notifications
SELECT 'Sample Notifications Check' as check_name, 
       CASE 
           WHEN COUNT(*) > 0 THEN 'PASS: Found ' || COUNT(*) || ' sample notifications'
           ELSE 'FAIL: No notifications found'
       END as result
FROM notifications;

-- Check for sample analytics data
SELECT 'Sample Analytics Check' as check_name, 
       CASE 
           WHEN COUNT(*) > 0 THEN 'PASS: Found ' || COUNT(*) || ' sample analytics records'
           ELSE 'FAIL: No analytics data found'
       END as result
FROM analytics;

-- Check for gamification data
SELECT 'Gamification Data Check' as check_name, 
       CASE 
           WHEN COUNT(*) > 0 THEN 'PASS: Found ' || COUNT(*) || ' gamification records'
           ELSE 'FAIL: No gamification data found'
       END as result
FROM gamification;

-- Check for event registrations
SELECT 'Event Registrations Check' as check_name, 
       CASE 
           WHEN COUNT(*) >= 0 THEN 'PASS: Found ' || COUNT(*) || ' event registrations'
           ELSE 'FAIL: Error checking event registrations'
       END as result
FROM event_registrations;

-- Check for settings data
SELECT 'Settings Data Check' as check_name, 
       CASE 
           WHEN COUNT(*) > 0 THEN 'PASS: Found ' || COUNT(*) || ' settings records'
           ELSE 'FAIL: No settings data found'
       END as result
FROM settings;

-- Summary of all checks
SELECT 'Database Status Summary' as check_name,
       CASE 
           WHEN (SELECT COUNT(*) FROM users) >= 3 
                AND (SELECT COUNT(*) FROM events) > 0 
                AND (SELECT COUNT(*) FROM notifications) > 0 
                AND (SELECT COUNT(*) FROM analytics) > 0 
                AND (SELECT COUNT(*) FROM gamification) > 0 
                AND (SELECT COUNT(*) FROM settings) > 0
           THEN 'PASS: Database is up to date with all sample data'
           ELSE 'FAIL: Database is missing some sample data or tables'
       END as result;