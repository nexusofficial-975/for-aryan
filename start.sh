#!/bin/bash
# Start Aryan's 20th Birthday Experience dev server
cd "$(dirname "$0")"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install --legacy-peer-deps
fi

echo "Starting dev server on http://localhost:3000"
npm run dev