# EventHub Database Schema

This document provides a clear overview of the EventHub database structure, including all tables and their relationships.

## Tables Overview

### 1. users
Stores user information and authentication data.

**Columns:**
- id (SERIAL PRIMARY KEY)
- name (VARCHAR(255) NOT NULL)
- email (VARCHAR(255) UNIQUE NOT NULL)
- password (VARCHAR(255) NOT NULL)
- role (VARCHAR(50) DEFAULT 'member')
- department (VARCHAR(255))
- position (VARCHAR(255))
- phone (VARCHAR(50))
- joinDate (DATE)
- location (VARCHAR(255))
- interests (TEXT)
- budgetPreference (INTEGER)
- availability (TEXT)
- dietaryRestrictions (TEXT)
- mobility (TEXT)
- profileVisibility (VARCHAR(50) DEFAULT 'public')
- contactSharing (BOOLEAN DEFAULT false)
- participationHistory (TEXT)
- twoFactorEnabled (BOOLEAN DEFAULT false)
- socialLogins (TEXT)
- language (VARCHAR(10) DEFAULT 'en')
- lastActivity (TIMESTAMP)
- status (VARCHAR(50) DEFAULT 'active')
- createdAt (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- updatedAt (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- site (VARCHAR(255))
- siteColor (VARCHAR(7))
- siteFlag (VARCHAR(10))

### 2. user_sites
Stores user-site relationships for multi-site support.

**Columns:**
- id (SERIAL PRIMARY KEY)
- user_id (INTEGER NOT NULL, FOREIGN KEY REFERENCES users(id) ON DELETE CASCADE)
- site (VARCHAR(255) NOT NULL)
- site_color (VARCHAR(7))
- site_flag (VARCHAR(10))
- is_primary (BOOLEAN DEFAULT false)
- created_at (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- updated_at (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- UNIQUE(user_id, site)

### 3. events
Stores event information and details.

**Columns:**
- id (SERIAL PRIMARY KEY)
- title (VARCHAR(255) NOT NULL)
- description (TEXT)
- date (DATE NOT NULL)
- time (VARCHAR(50))
- endDate (DATE)
- endTime (VARCHAR(50))
- location (VARCHAR(255))
- maxParticipants (INTEGER)
- minParticipants (INTEGER)
- participants (INTEGER DEFAULT 0)
- budget (INTEGER)
- status (VARCHAR(50) DEFAULT 'draft')
- category (VARCHAR(100))
- image (VARCHAR(255))
- registrationDeadline (DATE)
- waitlistEnabled (BOOLEAN DEFAULT false)
- allowPlusOnes (BOOLEAN DEFAULT false)
- departmentRestriction (VARCHAR(255))
- prerequisites (TEXT)
- difficulty (INTEGER)
- dressCode (VARCHAR(100))
- transportProvided (BOOLEAN DEFAULT false)
- accommodationProvided (BOOLEAN DEFAULT false)
- mealsIncluded (BOOLEAN DEFAULT false)
- insuranceProvided (BOOLEAN DEFAULT false)
- contactEmergency (VARCHAR(255))
- pricePerParticipant (INTEGER)
- depositRequired (BOOLEAN DEFAULT false)
- paymentMethods (TEXT)
- cancellationPolicy (TEXT)
- additionalFees (TEXT)
- eventType (VARCHAR(50) DEFAULT 'onsite')
- recurrencePattern (TEXT)
- externalPartners (TEXT)
- createdBy (VARCHAR(255))
- approvedBy (VARCHAR(255))
- approvedAt (TIMESTAMP)
- createdAt (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- updatedAt (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- site (VARCHAR(255))
- siteColor (VARCHAR(7))
- siteFlag (VARCHAR(10))
- withdrawalPeriod (INTEGER DEFAULT 7)
- penaltyPoints (INTEGER DEFAULT 10)
- accessibleToAllSites (BOOLEAN DEFAULT false)

### 4. proposals
Stores event proposals submitted by users.

**Columns:**
- id (SERIAL PRIMARY KEY)
- title (VARCHAR(255) NOT NULL)
- description (TEXT)
- proposedDates (TEXT)
- location (VARCHAR(255))
- estimatedBudget (INTEGER)
- category (VARCHAR(100))
- image (VARCHAR(255))
- status (VARCHAR(50) DEFAULT 'proposed')
- submittedBy (VARCHAR(255))
- department (VARCHAR(255))
- createdAt (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- updatedAt (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- site (VARCHAR(255))
- siteColor (VARCHAR(7))
- siteFlag (VARCHAR(10))

### 5. event_registrations
Tracks user registrations for events.

**Columns:**
- id (SERIAL PRIMARY KEY)
- event_id (INTEGER NOT NULL, FOREIGN KEY REFERENCES events(id) ON DELETE CASCADE)
- user_id (INTEGER NOT NULL, FOREIGN KEY REFERENCES users(id) ON DELETE CASCADE)
- registration_date (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- is_favorite (BOOLEAN DEFAULT false)
- UNIQUE(event_id, user_id)

### 6. event_votes
Tracks user votes on event proposals.

**Columns:**
- id (SERIAL PRIMARY KEY)
- event_id (INTEGER NOT NULL, FOREIGN KEY REFERENCES events(id) ON DELETE CASCADE)
- user_id (INTEGER NOT NULL, FOREIGN KEY REFERENCES users(id) ON DELETE CASCADE)
- created_at (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- UNIQUE(event_id, user_id)

### 7. notifications
Stores user notifications.

**Columns:**
- id (SERIAL PRIMARY KEY)
- userId (VARCHAR(255) NOT NULL)
- title (VARCHAR(255) NOT NULL)
- message (TEXT)
- type (VARCHAR(50) DEFAULT 'info')
- read (BOOLEAN DEFAULT false)
- timestamp (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)

### 8. notification_preferences
Stores user preferences for notification types.

**Columns:**
- id (SERIAL PRIMARY KEY)
- userId (VARCHAR(255) NOT NULL)
- eventType (VARCHAR(50) NOT NULL)
- emailEnabled (BOOLEAN DEFAULT true)
- pushEnabled (BOOLEAN DEFAULT true)
- inAppEnabled (BOOLEAN DEFAULT true)
- createdAt (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- updatedAt (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- UNIQUE(userId, eventType)

### 9. analytics
Stores application analytics data.

**Columns:**
- id (SERIAL PRIMARY KEY)
- metricName (VARCHAR(255) NOT NULL)
- value (INTEGER NOT NULL)
- description (TEXT)
- lastUpdated (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)

### 10. gamification
Stores user gamification points and levels.

**Columns:**
- id (SERIAL PRIMARY KEY)
- user_id (INTEGER NOT NULL, FOREIGN KEY REFERENCES users(id) ON DELETE CASCADE)
- points (INTEGER DEFAULT 0)
- level (INTEGER DEFAULT 1)
- badges (TEXT)
- lastUpdated (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)

### 11. gamification_penalty
Stores penalty points for users who don't show up to events.

**Columns:**
- id (SERIAL PRIMARY KEY)
- user_id (INTEGER NOT NULL, FOREIGN KEY REFERENCES users(id) ON DELETE CASCADE)
- event_id (INTEGER NOT NULL, FOREIGN KEY REFERENCES events(id) ON DELETE CASCADE)
- penalty_points (INTEGER DEFAULT 10)
- reason (VARCHAR(255))
- created_at (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)

### 12. saved_searches
Stores user saved search queries.

**Columns:**
- id (SERIAL PRIMARY KEY)
- user_id (INTEGER NOT NULL, FOREIGN KEY REFERENCES users(id) ON DELETE CASCADE)
- name (VARCHAR(255) NOT NULL)
- search_params (JSONB NOT NULL)
- created_at (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- updated_at (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)

### 13. settings
Stores application-wide settings.

**Columns:**
- id (SERIAL PRIMARY KEY)
- app_name (VARCHAR(255) DEFAULT 'EventHub')
- contact_email (VARCHAR(255) DEFAULT 'admin@eventhub.com')
- timezone (VARCHAR(255) DEFAULT 'Europe/Paris')
- proposals_tab_enabled (BOOLEAN DEFAULT true)
- created_at (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- updated_at (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)

## Relationships

1. **users** ←→ **user_sites** (One-to-Many)
   - One user can belong to multiple sites
   - Each user_site entry represents a user's association with a specific site

2. **users** ←→ **events** (One-to-Many)
   - One user can create multiple events (via createdBy field)

3. **events** ←→ **event_registrations** (One-to-Many)
   - One event can have multiple registrations
   - Each registration links an event to a user

4. **users** ←→ **event_registrations** (One-to-Many)
   - One user can register for multiple events

5. **events** ←→ **event_votes** (One-to-Many)
   - One event can receive votes from multiple users

6. **users** ←→ **event_votes** (One-to-Many)
   - One user can vote on multiple events

7. **users** ←→ **notifications** (One-to-Many)
   - One user can have multiple notifications

8. **users** ←→ **notification_preferences** (One-to-Many)
   - One user can have multiple notification preferences (one per event type)

9. **users** ←→ **gamification** (One-to-One)
   - Each user has one gamification record

10. **users** ←→ **gamification_penalty** (One-to-Many)
    - One user can have multiple penalty records

11. **events** ←→ **gamification_penalty** (One-to-Many)
    - One event can have multiple penalty records (for different users)

12. **users** ←→ **saved_searches** (One-to-Many)
    - One user can save multiple search queries

## Notes

1. The database uses a multi-site architecture where users can belong to multiple sites through the `user_sites` table.
2. Most tables have `createdAt` and `updatedAt` timestamp fields for audit purposes.
3. The `site`, `siteColor`, and `siteFlag` fields are used throughout multiple tables to support the multi-site feature.
4. Foreign key constraints ensure data integrity across related tables.
5. Default values are provided for most optional fields to ensure consistent data.