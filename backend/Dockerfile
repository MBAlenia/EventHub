FROM node:18-alpine

WORKDIR /app

# Configure npm for better network resilience
RUN npm config set registry https://registry.npmjs.org/ && \
    npm config set strict-ssl false

# Install dependencies and wget for health checks
RUN apk add --no-cache wget

# Install dependencies
COPY package*.json ./

# Install dependencies with network resilience
RUN npm ci --prefer-offline --no-audit --no-fund || npm install --prefer-offline --no-audit --no-fund

# Copy source code
COPY . .

# Expose port
EXPOSE 5002

# Start the application
CMD ["npm", "start"]