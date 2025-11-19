# System Settings Implementation

## Overview
This document describes the implementation of the system settings feature in the EventHub application. This feature allows administrators to configure global application settings through the admin panel.

## Features Implemented

### 1. Backend Implementation
- Created a new `settings` table in the PostgreSQL database
- Added a new REST API endpoint at `/api/settings/system`
- Implemented GET and PUT methods for retrieving and updating system settings
- Added proper authentication and authorization middleware

### 2. Frontend Implementation
- Enhanced the AdminTab component with system settings management
- Added form fields for configuring:
  - Application name
  - Contact email
  - Timezone
  - Proposals tab visibility
- Implemented real-time saving and feedback
- Added proper error handling

### 3. Database Schema
The settings table includes the following fields:
- `id`: Primary key (SERIAL)
- `app_name`: Application name (VARCHAR)
- `contact_email`: Contact email address (VARCHAR)
- `timezone`: Application timezone (VARCHAR)
- `proposals_tab_enabled`: Boolean flag for proposals tab visibility (BOOLEAN)
- `created_at`: Timestamp of creation (TIMESTAMP)
- `updated_at`: Timestamp of last update (TIMESTAMP)

## Technical Details

### API Endpoints
- `GET /api/settings/system` - Retrieve current system settings
- `PUT /api/settings/system` - Update system settings

### Authentication
All settings endpoints require:
1. Valid JWT token in Authorization header
2. Admin role verification

### Default Values
When no settings are configured, the system uses these defaults:
- App Name: "EventHub"
- Contact Email: "admin@eventhub.com"
- Timezone: "Europe/Paris"
- Proposals Tab Enabled: true

## Version Information
This feature was implemented in version 2.3.0 of the EventHub application.# System Settings Implementation

## Overview
This document describes the implementation of the system settings feature in the EventHub application. This feature allows administrators to configure global application settings through the admin panel.

## Features Implemented

### 1. Backend Implementation
- Created a new `settings` table in the PostgreSQL database
- Added a new REST API endpoint at `/api/settings/system`
- Implemented GET and PUT methods for retrieving and updating system settings
- Added proper authentication and authorization middleware

### 2. Frontend Implementation
- Enhanced the AdminTab component with system settings management
- Added form fields for configuring:
  - Application name
  - Contact email
  - Timezone
  - Proposals tab visibility
- Implemented real-time saving and feedback
- Added proper error handling

### 3. Database Schema
The settings table includes the following fields:
- `id`: Primary key (SERIAL)
- `app_name`: Application name (VARCHAR)
- `contact_email`: Contact email address (VARCHAR)
- `timezone`: Application timezone (VARCHAR)
- `proposals_tab_enabled`: Boolean flag for proposals tab visibility (BOOLEAN)
- `created_at`: Timestamp of creation (TIMESTAMP)
- `updated_at`: Timestamp of last update (TIMESTAMP)

## Technical Details

### API Endpoints
- `GET /api/settings/system` - Retrieve current system settings
- `PUT /api/settings/system` - Update system settings

### Authentication
All settings endpoints require:
1. Valid JWT token in Authorization header
2. Admin role verification

### Default Values
When no settings are configured, the system uses these defaults:
- App Name: "EventHub"
- Contact Email: "admin@eventhub.com"
- Timezone: "Europe/Paris"
- Proposals Tab Enabled: true

## Version Information
This feature was implemented in version 2.3.0 of the EventHub application.