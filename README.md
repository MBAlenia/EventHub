# EventHub

EventHub is a comprehensive event management platform that allows users to create, manage, and participate in events. This application includes features for event planning, proposal submission, voting, notifications, and analytics.

## Features

- **Event Management**: Create, update, and manage events
- **Proposal System**: Submit and vote on event proposals
- **User Management**: Role-based access control (member, organizer, admin)
- **Real-time Notifications**: WebSocket-powered notifications
- **Analytics Dashboard**: Visualize event data and statistics
- **Calendar View**: Browse events in a calendar format
- **Profile Management**: User profiles with preferences
- **Multi-language Support**: Support for multiple languages

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL database
- npm or yarn package manager

## Installation

### Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env` file in the backend directory with the following variables:
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=eventhub
   DB_USER=your_username
   DB_PASSWORD=your_password
   PORT=5002
   ```

4. Start the backend server:
   ```bash
   npm start
   ```

### Frontend

1. Navigate to the root directory:
   ```bash
   cd ..
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the frontend development server:
   ```bash
   npm start
   ```

## Testing

### Notification System Test

To test the notification system with multiple users:

```bash
cd backend
npm run test-notifications
```

This script will:
- Register two test users
- Connect to the WebSocket server
- Create a test event and proposal
- Verify that notifications are sent to both users

## Database Setup

The application will automatically create the necessary tables on first run. Make sure your PostgreSQL database is running and the credentials in your `.env` file are correct.

## API Documentation

The backend API includes endpoints for:
- User authentication (register, login, profile management)
- Event management (create, read, update, delete)
- Proposal management (submit, vote, update)
- Notifications (real-time via WebSocket, mark as read/unread)
- Analytics (event statistics and metrics)
- Notification preferences (get and update user preferences)

## Notification System

The notification system includes:
- Real-time notifications via WebSocket
- Notification filtering by read status and type
- Notification preferences management
- Support for multiple notification channels (in-app, email, push)

## Development

### Folder Structure

```
eventhub/
├── backend/
│   ├── server.js          # Main server file
│   ├── package.json       # Backend dependencies
│   └── ...                # Other backend files
├── src/                   # Frontend source code
│   ├── components/        # React components
│   ├── api.js            # API service
│   └── ...                # Other frontend files
├── docs/                  # Documentation
└── README.md             # This file
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a pull request

## License

This project is licensed under the MIT License.

## Support

For support, please open an issue on the GitHub repository or contact the development team.