# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.3.1] - 2025-11-18

### Added
- Windows SSO authentication implementation
- SSO login button on LoginPage.jsx
- SSO login endpoint in backend auth routes
- Modular route files for better code organization
- Specialized modules for socket and database handling

### Changed
- Replaced Google/Apple login options with Windows SSO
- Split monolithic server.js into multiple route modules
- Reordered gamification routes to fix leaderboard API conflict
- Updated database configuration for Docker environment

### Fixed
- Gamification leaderboard API 500 error
- Route parameter conflicts in gamification module
- Database connection issues in Docker environment

### Improved
- Code maintainability through modularization
- Error handling and logging
- Separation of concerns in backend architecture
- Docker environment configuration

## [1.3.0] - 2025-11-17

### Added
- Complete event management system
- Proposal voting system
- User role switching functionality
- Analytics dashboard with charts
- Complete notification system
- Profile management features
- Calendar view enhancements
- Admin management features

### Fixed
- PostgreSQL numeric field handling issues
- Various API endpoint problems
- Form validation and error handling

## [1.2.0] - 2025-11-16

### Added
- Initial application structure
- Basic authentication system
- Event creation and management
- User registration and login
- Docker containerization
- PostgreSQL database integration

### Known Issues
- Some API endpoints require authentication fixes
- UI needs responsive design improvements