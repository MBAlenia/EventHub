# EventHub Docker Build Instructions

## Troubleshooting Network Issues During Build

If you encounter network issues during the Docker build process (ECONNRESET errors), try these solutions:

### Solution 1: Increase Docker network timeout
```bash
docker build --network=host -t eventhub-frontend .
```

### Solution 2: Use build arguments for proxy settings
If you're behind a corporate proxy:
```bash
docker build --build-arg HTTP_PROXY=http://your-proxy:port --build-arg HTTPS_PROXY=https://your-proxy:port -t eventhub-frontend .
```

### Solution 3: Build services individually
```bash
# Build backend first
docker-compose build eventhub-backend

# Then build frontend
docker-compose build eventhub-frontend
```

### Solution 4: Clear Docker cache and retry
```bash
# Clear Docker build cache
docker builder prune -a

# Rebuild with no cache
docker-compose build --no-cache
```

### Solution 5: Use alternative registry
If the default npm registry is blocked, you can use an alternative:
```bash
npm config set registry https://npmmirror.com/
```

### Solution 6: Manual npm install (for persistent network issues)
If you continue to have network issues, you can try installing dependencies locally and then building:

1. Install dependencies locally:
```bash
npm install
```

2. Copy node_modules to backend:
```bash
cd backend
npm install
cd ..
```

3. Build with cached dependencies:
```bash
docker-compose build --no-cache
```

## Standard Build Commands

### Development Build
```bash
docker-compose up --build
```

### Production Build
```bash
docker-compose -f docker-compose-prod.yml up --build
```

### Stop Services
```bash
docker-compose down
```

### View Logs
```bash
docker-compose logs
```

## Common Build Issues and Solutions

### Issue: ECONNRESET during npm install
This is typically a network connectivity issue. Try:
1. Using a different network
2. Configuring proxy settings if behind a corporate firewall
3. Using the `--prefer-offline` flag in npm install commands

### Issue: Slow builds
Large node_modules can slow down Docker builds. Consider:
1. Using .dockerignore to exclude unnecessary files
2. Using multi-stage builds to reduce final image size
3. Using npm ci instead of npm install for faster, deterministic installs

### Issue: Dependency conflicts
If you encounter dependency conflicts:
1. Delete package-lock.json and node_modules
2. Run npm install to regenerate lock file
3. Rebuild Docker containers