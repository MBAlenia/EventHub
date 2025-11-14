# EventHub - Enterprise Event Management Platform

EventHub is a comprehensive platform for managing corporate events, proposals, and team activities.

## Features

- Event creation and management
- Proposal submission and voting
- User authentication and profiles
- Team collaboration tools
- Analytics and reporting

## Prerequisites

- Docker and Docker Compose
- Node.js (for development)
- PostgreSQL client tools (psql)

## Quick Start with Docker

### Development Setup

1. Clone the repository
2. Run `docker-compose up --build` to start all services
3. Access the application at `http://localhost:3000`
4. Backend API is available at `http://localhost:5002`
5. PostgreSQL database is available at `localhost:5432`
6. pgAdmin is available at `http://localhost:5050`

### Production Setup

1. Ensure environment variables are set in `.env.prod`
2. Run `docker-compose -f docker-compose-prod.yml up -d` to start services
3. Access the application at your configured domain
4. PostgreSQL database is available at `localhost:5432`
5. pgAdmin is available at your configured subdomain

## Database Management

### Populate Sample Data

Run the sample data population script:

```bash
# On Unix/Linux/MacOS
./run-populate-data.sh

# On Windows
run-populate-data.bat
```

### Update Database with SQL Script

We've provided SQL scripts to update the database with all sample data:

- `update-database.sql` - Contains all sample data
- `run-update-database.sh` - Shell script to execute the SQL file
- `run-update-database.bat` - Windows batch script to execute the SQL file

To run the update:

```bash
# On Unix/Linux/MacOS
./run-update-database.sh

# On Windows
run-update-database.bat
```

## Services Overview

### Development (`docker-compose.yml`)

- **Frontend**: React application on port 3000
- **Backend**: Express.js API on port 5002
- **PostgreSQL**: Database on port 5432
- **pgAdmin**: Database administration on port 5050

### Production (`docker-compose-prod.yml`)

- **Frontend**: React application (built for production)
- **Backend**: Express.js API with production settings
- **PostgreSQL**: Database with persistent storage
- **pgAdmin**: Remote database administration with Traefik routing

## Environment Variables

Copy `.env.example` to `.env` for development or `.env.prod` for production and adjust values as needed.

## Accessing pgAdmin Remotely

In the production setup, pgAdmin is now accessible remotely through Traefik routing. The default credentials are:

- Email: admin@eventhub.com
- Password: admin

These can be customized through environment variables:

- `PGADMIN_DEFAULT_EMAIL`
- `PGADMIN_DEFAULT_PASSWORD`

## Troubleshooting

If you encounter issues:

1. Ensure all Docker containers are running: `docker-compose ps`
2. Check logs: `docker-compose logs [service-name]`
3. Restart services: `docker-compose down && docker-compose up --build`

For production issues:

1. Check production logs: `docker-compose -f docker-compose-prod.yml logs`
2. Restart production services: `docker-compose -f docker-compose-prod.yml down && docker-compose -f docker-compose-prod.yml up -d`
