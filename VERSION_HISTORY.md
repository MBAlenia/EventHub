# EventHub - Version History

## v2.7.1 (November 20, 2025)
### Added
- Fixed build error by properly destructuring changeLanguage from useTranslation hook
- Added NotificationPanel component for managing user notifications
- Implemented language change functionality in user profile settings
- Enhanced event filtering with search, category, and date range filters

### Fixed
- Resolved "changeLanguage is not defined" build error
- Fixed event registration and unregistration alerts to use translations
- Fixed event cancellation and deletion confirmation dialogs to use translations
- Fixed profile update error messages to use translations

## v2.7.0 (November 19, 2025)
### Added
- Header style reverted to traditional design while maintaining functionality
- Improved member management with robust error handling
- Enhanced analytics dashboard with proper data retrieval
- Fixed notification system functionality

### Fixed
- Invalid date display in member management
- Member modify/delete button functionality
- JSON parsing errors in user data handling
- Header styling consistency

## v2.6.0 (November 19, 2025)
### Added
- Enhanced password reset functionality with improved error handling
- Complete member management system with edit/delete capabilities
- Analytics dashboard data population scripts
- Notification panel for viewing all notifications
- Last activity date display in member management

### Fixed
- Member management functionality in admin panel
- Analytics dashboard data retrieval issues
- Notification system "Voir toutes les modifications" functionality
- Last activity date display in member management

## v2.5.0 (November 19, 2025)
### Added
- Advanced data visualization features in analytics dashboard
- Detailed analytics API endpoint with comprehensive data for visualization
- Category distribution charts using pie charts
- Participation trends visualization using line charts
- Event status breakdown visualization using bar charts
- Integration of Chart.js library for advanced data visualization

## v2.4.0 (November 19, 2025)
### Added
- Data export/import functionality in admin panel
- Backend API endpoints for exporting and importing application data
- File upload capability for data import
- JSON export format for all application data

## v2.3.0 (November 19, 2025)
### Added
- System settings management in admin panel
- Backend API for managing application settings
- Settings database table for persistent configuration

## v2.2.0 (November 18, 2025)
### Added
- Complete mobile responsiveness implementation
- Touch-friendly controls for all interactive elements
- Responsive design optimization for various screen sizes
- Mobile menu for navigation on small screens

## v2.1.0 (November 17, 2025)
### Added
- Password reset functionality moved to profile settings
- User profile editing capabilities
- Privacy settings management
- Notification preferences configuration

### Changed
- Removed unused settings icon from Header.jsx

## v2.0.0 (November 16, 2025)
### Added
- Complete user authentication system
- Role-based access control (admin, organizer, member)
- Event management functionality
- Proposal system with voting
- Notification system
- Analytics dashboard
- Admin panel with user management

### Changed
- Major architectural improvements
- Enhanced security measures
- Improved UI/UX design

## v1.3.2 (November 18, 2025)
### Added
- Windows SSO login option
- Real API connection in profile editing
- Modular backend architecture

### Changed
- Replaced Google/Apple login with Windows SSO
- Improved backend structure with dependency injection

### Fixed
- Gamification leaderboard API error
- Docker environment configuration

## v1.3.1 (November 18, 2025)
### Added
- Password change capability in profile settings

### Changed
- Moved password reset from separate feature to profile settings

## v1.2.0 (November 17, 2025)
### Added
- Complete Event Management System
- Proposal Voting System
- User Role Management
- Analytics Dashboard
- Notification System
- Profile Management
- Calendar View Enhancements
- Admin Management Features

### Fixed
- PostgreSQL numeric field handling
- API endpoint issues

## v1.1.0 (November 16, 2025)
### Added
- Initial application structure
- Basic authentication system
- Event creation and management
- User registration and login
- Docker containerization
- PostgreSQL database integration