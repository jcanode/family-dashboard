#!/bin/bash
echo "Starting Family Dashboard..."

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install || { echo "Failed to install dependencies"; exit 1; }
fi

# Build shared package if not built
if [ ! -d "shared/dist" ]; then
    echo "Building shared package..."
    npm run build -w shared || { echo "Failed to build shared package"; exit 1; }
fi

# Kill any existing processes on our ports
echo "Cleaning up old processes..."
lsof -ti:3000 | xargs kill -9 2>/dev/null
lsof -ti:5173 | xargs kill -9 2>/dev/null

# Start the app
echo "Starting client and server..."
npm run dev
