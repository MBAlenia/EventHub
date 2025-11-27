# Version History

## v2.7.3 (2025-11-27)

### Fixed
- Removed duplicate profile entries in translation files for all languages (English, French, Portuguese, Spanish)
- Ensured consistency in profile edit and profile sections across all translation files
- Fixed incorrect key ordering and duplicate keys in translation files

## v2.7.2 (2025-11-26)

### Fixed
- Resolved 500 Internal Server Error in stats API endpoint caused by incorrect table alias in SQL query
- Fixed ReferenceError in Docker backend container related to authorizeAdmin middleware
- Corrected site filter logic in proposal statistics query to use proper table alias

## v2.7.1 (2025-11-20)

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

## v2.5.0 (2025-11-19)

### Added
- Advanced data visualization features in analytics dashboard
- Detailed analytics API endpoint with comprehensive data for visualization
- Category distribution charts using pie charts
- Participation trends visualization using line charts
- Event status breakdown visualization using bar charts
- Integration of Chart.js library for advanced data visualization

### Fixed
- Various bug fixes and performance improvements

## v2.4.0 (2025-11-19)

### Added
- Data export/import functionality in admin panel
- Backend API endpoints for exporting and importing application data
- File upload capability for data import
- JSON export format for all application data

### Fixed
- Various bug fixes and performance improvements

## v2.3.0 (2025-11-19)

### Added
- System settings management in admin panel
- Backend API for managing application settings
- Settings database table for persistent configuration

### Fixed
- Various bug fixes and performance improvements

## v2.2.0 (2025-11-19)

### Added
- Complete mobile responsiveness implementation
- Touch-friendly controls for all interactive elements
- Responsive design optimization for various screen sizes
- Mobile menu for navigation on small screens

### Fixed
- Various bug fixes and performance improvements

## v2.1.0 (2025-11-18)

### Added
- Password reset functionality moved to profile settings
- User profile editing capabilities
- Privacy settings management
- Notification preferences configuration

### Fixed
- Various bug fixes and performance improvements

## v2.0.0 (2025-11-17)

### Added
- Complete user authentication system
- Role-based access control (admin, organizer, member)
- Event management functionality
- Proposal system with voting
- Notification system
- Analytics dashboard
- Admin panel with user management

### Fixed
- Major architectural improvements
- Enhanced security measures
- Improved UI/UX design