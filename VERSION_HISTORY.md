# EventHub Version History

## v1.3.1 (Current Version)
**Release Date:** November 18, 2025

### Features Implemented:
- Windows SSO Authentication Implementation
  - Added Windows SSO login button to LoginPage.jsx
  - Implemented SSO login endpoint in backend
  - Replaced Google/Apple login options with Windows SSO

- Backend Code Modularization
  - Split monolithic server.js into separate route modules:
    - users.js
    - events.js
    - proposals.js
    - notifications.js
    - analytics.js
    - gamification.js
    - eventRegistrations.js
    - general.js
  - Created specialized modules:
    - socket.js for real-time notifications
    - database.js for database initialization and sample data
  - Implemented dependency injection pattern for all route modules

- Gamification System Fixes
  - Fixed leaderboard API endpoint routing conflict
  - Reordered gamification routes to prevent parameter conflicts
  - Verified gamification data initialization

### Bug Fixes:
- Fixed gamification leaderboard API 500 error
- Resolved route parameter conflicts in gamification module
- Fixed database connection configuration for Docker environment

### Technical Improvements:
- Improved code maintainability through modularization
- Enhanced error handling and logging
- Better separation of concerns in backend architecture
- Docker environment configuration optimization

## v1.2.0
**Release Date:** November 17, 2025

### Features Implemented:
- Complete Event Management System
- Proposal Voting System
- User Role Management
- Analytics Dashboard
- Notification System
- Profile Management
- Calendar View Enhancements
- Admin Management Features

### Bug Fixes:
- Fixed PostgreSQL numeric field handling
- Resolved API endpoint issues
- Fixed form validation and error handling

## v1.1.0
**Release Date:** November 16, 2025

### Features Implemented:
- Initial application structure
- Basic authentication system
- Event creation and management
- User registration and login
- Docker containerization
- PostgreSQL database integration

### Known Issues:
- Some API endpoints require authentication fixes
- UI needs responsive design improvements