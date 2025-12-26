FROM node:20-alpine

WORKDIR /app

# Copy package files for all workspaces
COPY package.json package-lock.json* ./
COPY client/package.json ./client/
COPY shared/package.json ./shared/

# Install all dependencies
RUN npm install

# Copy source code
COPY shared ./shared
COPY client ./client

# Build shared package
RUN npm run build -w shared

# Expose Vite dev server port
EXPOSE 5173

# Set environment variable to indicate running in Docker
ENV DOCKER=true

# Start development server with host flag for Docker
CMD ["npm", "run", "dev", "-w", "client", "--", "--host", "0.0.0.0"]
