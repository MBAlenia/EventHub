#!/bin/bash

# EventHub Deployment Script

# Build and deploy the application using docker-compose
echo "Building and deploying EventHub application..."

# Stop any existing containers
docker-compose -f docker-compose-prod.yml down

# Build and start the services
docker-compose -f docker-compose-prod.yml up --build -d

echo "EventHub deployment completed!"
echo "Frontend available at: https://eventhub.academy.alenia.io"
echo "Backend API available at: https://eventhub-api.academy.alenia.io"