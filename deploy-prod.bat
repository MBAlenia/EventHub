@echo off
:: EventHub Production Deployment Script for Windows

echo Starting EventHub production deployment...

:: Check if we're in the correct directory
if not exist "package.json" (
    echo Error: package.json not found. Please run this script from the project root directory.
    exit /b 1
)

:: Get current version
for /f "tokens=*" %%i in ('node -p "require('./package.json').version"') do set VERSION=%%i
echo Deploying version %VERSION%

:: Create a git tag for this release
echo Creating git tag v%VERSION%
git add .
git commit -m "Release version %VERSION% - Production deployment with build fixes and internationalization improvements"
git tag -a "v%VERSION%" -m "Production release v%VERSION% - Build fixes and internationalization improvements"

:: Build the application
echo Building the application...
npm run build

if %errorlevel% neq 0 (
    echo Error: Build failed. Aborting deployment.
    exit /b 1
)

echo Build successful!

:: Deploy using Docker
echo Building and deploying with Docker...
docker-compose -f docker-compose-prod.yml down
docker-compose -f docker-compose-prod.yml up -d --build

if %errorlevel% neq 0 (
    echo Error: Docker deployment failed.
    exit /b 1
)

echo Deployment completed successfully!
echo EventHub v%VERSION% is now running in production.