FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Expose port
EXPOSE 5002

# Start the application
CMD ["npm", "start"]