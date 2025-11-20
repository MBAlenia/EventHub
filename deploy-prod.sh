#!/bin/bash

# EventHub Production Deployment Script

echo "Starting EventHub production deployment..."

# Check if we're in the correct directory
if [ ! -f "package.json" ]; then
    echo "Error: package.json not found. Please run this script from the project root directory."
    exit 1
fi

# Get current version
VERSION=$(node -p "require('./package.json').version")
echo "Deploying version $VERSION"

# Create a git tag for this release
echo "Creating git tag v$VERSION"
git add .
git commit -m "Release version $VERSION - Production deployment with build fixes and internationalization improvements"
git tag -a "v$VERSION" -m "Production release v$VERSION - Build fixes and internationalization improvements"

# Build the application
echo "Building the application..."
npm run build

if [ $? -ne 0 ]; then
    echo "Error: Build failed. Aborting deployment."
    exit 1
fi

echo "Build successful!"

# Deploy using Docker
echo "Building and deploying with Docker..."
docker-compose -f docker-compose-prod.yml down
docker-compose -f docker-compose-prod.yml up -d --build

if [ $? -ne 0 ]; then
    echo "Error: Docker deployment failed."
    exit 1
fi

echo "Deployment completed successfully!"
echo "EventHub v$VERSION is now running in production."