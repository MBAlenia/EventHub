# EventHub Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Technology Stack](#technology-stack)
4. [Installation](#installation)
5. [Usage](#usage)
6. [API Endpoints](#api-endpoints)
7. [Development](#development)
8. [Deployment](#deployment)
9. [License](#license)

## Project Overview

EventHub is a comprehensive event management platform that allows organizations to create, manage, and participate in events. The platform includes features for event creation, proposal voting, user management, notifications, analytics, and gamification.

## Features

- **Event Management**: Create and manage events with detailed information
- **Proposal System**: Submit and vote on event proposals
- **User Management**: Role-based access control (admin, organizer, member)
- **Notifications**: Real-time notifications using WebSocket
- **Analytics**: Dashboard with event metrics and statistics
- **Gamification**: Points system and leaderboard to encourage participation
- **Calendar Integration**: Calendar view of events
- **Authentication**: Windows SSO authentication

## Technology Stack

### Frontend
- React.js
- Axios for API requests
- Socket.IO client for real-time notifications

### Backend
- Node.js with Express.js
- PostgreSQL database
- Socket.IO for real-time communication
- JWT for authentication

### Deployment
- Docker containerization
- Nginx web server

## Installation

### Prerequisites
- Docker and Docker Compose
- Node.js (for development)
- PostgreSQL (when not using Docker)

### Steps
1. Clone the repository:
   ```bash
   git clone <repository-url>
   ```

2. Navigate to the project directory:
   ```bash
   cd eventhub
   ```

3. Start the application using Docker:
   ```bash
   docker-compose up --build
   ```

## Usage

- Frontend: http://localhost:3000
- Backend API: http://localhost:5002
- pgAdmin: http://localhost:5000 (for database management)

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/sso-login` - Windows SSO login
- `GET /api/auth/user` - Get current user information

### Users
- `GET /api/users` - Get all users (admin only)
- `POST /api/users` - Create a new user (admin only)
- `PUT /api/users/:id` - Update a user (admin only)
- `DELETE /api/users/:id` - Delete a user (admin only)

### Events
- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get a specific event
- `POST /api/events` - Create a new event
- `PUT /api/events/:id` - Update an event
- `DELETE /api/events/:id` - Delete an event

### Proposals
- `GET /api/proposals` - Get all proposals
- `POST /api/proposals` - Create a new proposal
- `PUT /api/proposals/:id` - Update a proposal
- `DELETE /api/proposals/:id` - Delete a proposal

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/read-all` - Mark all notifications as read
- `PUT /api/notifications/:id/unread` - Mark notification as unread

### Gamification
- `GET /api/gamification/leaderboard` - Get leaderboard
- `GET /api/gamification/:userId` - Get user gamification data
- `POST /api/gamification/:userId/points` - Add points to user (admin only)

## Development

### Backend Development
```bash
cd backend
npm install
npm start
```

### Frontend Development
```bash
npm install
npm start
```

## Deployment

For production deployment:
```bash
docker-compose -f docker-compose-prod.yml up --build -d
```

## License

This project is licensed under the MIT License.