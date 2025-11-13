@echo off
REM EventHub Deployment Script for Windows

REM Build and deploy the application using docker-compose
echo Building and deploying EventHub application...

REM Stop any existing containers
docker-compose -f docker-compose-prod.yml down

REM Build and start the services
docker-compose -f docker-compose-prod.yml up --build -d

echo EventHub deployment completed!
echo Frontend available at: https://eventhub.academy.alenia.io
echo Backend API available at: https://eventhub-api.academy.alenia.io