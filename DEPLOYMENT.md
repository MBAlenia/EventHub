# EventHub Production Deployment Guide

This document describes the process for deploying EventHub to a production environment.

## Prerequisites

1. Node.js and npm installed
2. Docker and Docker Compose installed
3. Git installed
4. Access to the production server

## Versioning

EventHub follows semantic versioning (SemVer):
- MAJOR version for incompatible API changes
- MINOR version for backward-compatible functionality
- PATCH version for backward-compatible bug fixes

Current version: 2.7.1

## Deployment Process

### 1. Prepare for Deployment

1. Ensure all changes are committed to Git
2. Update the version number in `package.json`
3. Update `VERSION_HISTORY.md` and `CHANGELOG.md` with release notes
4. Run tests to ensure everything works correctly

### 2. Build and Tag Release

The deployment scripts automatically handle:
- Creating a Git commit with release information
- Creating an annotated Git tag with the version number
- Building the React application

### 3. Deploy to Production

Use the appropriate deployment script for your environment:

#### On Linux/macOS:
```bash
./deploy-prod.sh
```

#### On Windows:
```cmd
deploy-prod.bat
```

### 4. Manual Deployment Steps (Alternative)

If you prefer to deploy manually:

1. Build the application:
   ```bash
   npm run build
   ```

2. Create a Git tag:
   ```bash
   git add .
   git commit -m "Release version 2.7.1"
   git tag -a v2.7.1 -m "Release version 2.7.1"
   ```

3. Deploy with Docker:
   ```bash
   docker-compose -f docker-compose-prod.yml down
   docker-compose -f docker-compose-prod.yml up -d --build
   ```

## Rollback Procedure

If issues are discovered in production:

1. Stop the current containers:
   ```bash
   docker-compose -f docker-compose-prod.yml down
   ```

2. Checkout the previous stable tag:
   ```bash
   git checkout v2.7.0
   ```

3. Redeploy:
   ```bash
   docker-compose -f docker-compose-prod.yml up -d --build
   ```

## Monitoring

After deployment, monitor:
- Application logs: `docker-compose -f docker-compose-prod.yml logs -f`
- Container status: `docker-compose -f docker-compose-prod.yml ps`
- Application accessibility through the browser

## Troubleshooting

Common issues and solutions:

1. **Build failures**: Check for syntax errors or missing dependencies
2. **Docker issues**: Ensure Docker daemon is running and has sufficient resources
3. **Port conflicts**: Make sure ports 5002 (backend) and 3000 (frontend) are available