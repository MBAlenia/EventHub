# EventHub Core Database Schema

This document outlines the essential tables and columns needed for the core functionality of EventHub, removing unnecessary fields for better clarity and understanding.

## Core Tables

### 1. users
Essential user information for authentication and basic profile management.

**Essential Columns:**
- id (SERIAL PRIMARY KEY)
- name (VARCHAR(255) NOT NULL)
- email (VARCHAR(255) UNIQUE NOT NULL)
- password (VARCHAR(255) NOT NULL)
- role (VARCHAR(50) DEFAULT 'member') - Values: 'member', 'organizer', 'admin', 'super-admin'
- department (VARCHAR(255))
- position (VARCHAR(255))
- phone (VARCHAR(50))
- joinDate (DATE)
- location (VARCHAR(255))
- createdAt (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- updatedAt (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- status (VARCHAR(50) DEFAULT 'active')

### 2. user_sites
User to site associations for multi-site support.

**Essential Columns:**
- id (SERIAL PRIMARY KEY)
- user_id (INTEGER NOT NULL, FOREIGN KEY REFERENCES users(id) ON DELETE CASCADE)
- site (VARCHAR(255) NOT NULL) - Values: 'France', 'Spain', 'Portugal', 'United Kingdom'
- is_primary (BOOLEAN DEFAULT false)
- created_at (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- UNIQUE(user_id, site)

### 3. events
Core event information.

**Essential Columns:**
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
- status (VARCHAR(50) DEFAULT 'draft') - Values: 'draft', 'proposed', 'approved', 'cancelled', 'completed'
- category (VARCHAR(100))
- createdBy (VARCHAR(255))
- createdAt (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- updatedAt (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- site (VARCHAR(255)) - Values: 'France', 'Spain', 'Portugal', 'United Kingdom'

### 4. event_registrations
Tracks which users are registered for which events.

**Essential Columns:**
- id (SERIAL PRIMARY KEY)
- event_id (INTEGER NOT NULL, FOREIGN KEY REFERENCES events(id) ON DELETE CASCADE)
- user_id (INTEGER NOT NULL, FOREIGN KEY REFERENCES users(id) ON DELETE CASCADE)
- registration_date (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- UNIQUE(event_id, user_id)

### 5. proposals
Event proposals submitted by users.

**Essential Columns:**
- id (SERIAL PRIMARY KEY)
- title (VARCHAR(255) NOT NULL)
- description (TEXT)
- proposedDates (TEXT)
- location (VARCHAR(255))
- estimatedBudget (INTEGER)
- category (VARCHAR(100))
- status (VARCHAR(50) DEFAULT 'proposed') - Values: 'proposed', 'approved', 'rejected'
- submittedBy (VARCHAR(255))
- department (VARCHAR(255))
- createdAt (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- updatedAt (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- site (VARCHAR(255)) - Values: 'France', 'Spain', 'Portugal', 'United Kingdom'

### 6. notifications
User notifications.

**Essential Columns:**
- id (SERIAL PRIMARY KEY)
- userId (VARCHAR(255) NOT NULL)
- title (VARCHAR(255) NOT NULL)
- message (TEXT)
- type (VARCHAR(50) DEFAULT 'info') - Values: 'info', 'warning', 'error', 'success'
- read (BOOLEAN DEFAULT false)
- timestamp (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)

## Core Relationships

1. **users** ←→ **user_sites** (One-to-Many)
   - One user can belong to multiple sites

2. **users** ←→ **events** (One-to-Many)
   - One user can create multiple events

3. **events** ←→ **event_registrations** (One-to-Many)
   - One event can have multiple registrations

4. **users** ←→ **event_registrations** (One-to-Many)
   - One user can register for multiple events

5. **users** ←→ **proposals** (One-to-Many)
   - One user can submit multiple proposals

6. **users** ←→ **notifications** (One-to-Many)
   - One user can have multiple notifications

## Removed Tables/Columns Explanation

The following tables and columns have been removed from this core schema as they are either:
1. Not essential for basic functionality
2. Used for advanced features that can be added later
3. Redundant or duplicative

### Removed Tables:
- `notification_preferences` - Advanced notification settings
- `analytics` - Analytics tracking
- `gamification` - Gamification system
- `gamification_penalty` - Penalty system
- `saved_searches` - Saved search queries
- `settings` - Application settings
- `event_votes` - Voting system

### Removed Columns (from core tables):
- Most profile customization fields in `users`
- Detailed event planning fields in `events`
- Payment and logistics fields in `events`
- Image fields
- Advanced filtering fields

## Benefits of This Core Schema

1. **Simplicity**: Easier to understand and maintain
2. **Performance**: Fewer tables and columns mean faster queries
3. **Scalability**: Can easily add advanced features later
4. **Focus**: Concentrates on the essential event management functionality
5. **Maintainability**: Less code to maintain and fewer potential points of failure

## When to Use This Schema

This core schema should be used when:
- Starting a new implementation
- Simplifying an existing system
- Teaching the basic concepts
- Creating a minimal viable product (MVP)

For production use, the full schema with all tables and columns should be used to provide the complete feature set.