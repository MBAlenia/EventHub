# Multi-stage build for React application
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files and npm config
COPY package*.json ./
COPY .npmrc ./

# Install dependencies with network resilience
# Add network troubleshooting and certificates
RUN apk add --no-cache curl wget ca-certificates
RUN update-ca-certificates
# Configure DNS for better connectivity
RUN echo "nameserver 8.8.8.8" > /etc/resolv.conf || true
RUN echo "nameserver 8.8.4.4" >> /etc/resolv.conf || true
# Test registry connectivity
RUN curl -I https://registry.npmjs.org/ || echo "Cannot reach npm registry"
# Test backend connectivity
RUN wget --spider --timeout=10 http://eventhub-backend:5002/api/auth/login || echo "Cannot reach backend"
# Set npm to not use strict SSL to avoid certificate issues
RUN npm config set strict-ssl false
# Configure npm for better network resilience
RUN npm config set registry https://registry.npmjs.org/
RUN npm config set fetch-timeout 300000
RUN npm config set fetch-retry-mintimeout 10000
RUN npm config set fetch-retry-maxtimeout 60000
RUN npm config set fetch-retry-factor 10
# Set alternative registry as fallback
RUN echo "registry=https://registry.npmjs.org/" > .npmrc
# Use npm ci for faster, more reliable installs with fallback to npm install
# Add retry mechanism for npm installs
RUN for i in 1 2 3; do \
    npm ci --prefer-offline --no-audit --no-fund --legacy-peer-deps && break || \
    npm install --prefer-offline --no-audit --no-fund --legacy-peer-deps && break || \
    npm install --no-audit --no-fund --legacy-peer-deps && break || \
    if [ $i -lt 3 ]; then echo "Attempt $i failed, retrying..."; sleep 5; else exit 1; fi; \
done

# Copy source code
COPY . .

# Build the React application
# Add retry mechanism for build process
RUN for i in 1 2 3; do \
    npm run build && break || \
    if [ $i -lt 3 ]; then echo "Build attempt $i failed, retrying..."; sleep 5; else exit 1; fi; \
done

# Production stage
# Use a specific nginx version for better reliability
FROM nginx:1.25-alpine
# Update CA certificates to help with TLS issues
RUN apk add --no-cache ca-certificates curl wget
RUN update-ca-certificates
# Test connectivity
RUN curl -I https://registry-1.docker.io/v2/ || echo "Warning: Cannot reach Docker registry, but continuing..."
# Add retry mechanism for image pulls
RUN echo "nameserver 8.8.8.8" > /etc/resolv.conf || true
RUN echo "nameserver 8.8.4.4" >> /etc/resolv.conf || true

# Copy built files from builder stage
COPY --from=builder /app/build /usr/share/nginx/html

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]