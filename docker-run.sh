#!/bin/bash

# Build and run with Docker Compose
# Usage: ./docker-run.sh

set -e

echo "🐳 Building Docker images..."
docker-compose build

echo "🚀 Starting services..."
docker-compose up -d

echo "✅ Services started successfully!"
echo ""
echo "📊 Service Status:"
docker-compose ps

echo ""
echo "🌐 Application is running at: http://localhost:3000"
echo "🗄️  MongoDB is running at: mongodb://localhost:27017"
echo ""
echo "📝 To view logs: docker-compose logs -f"
echo "🛑 To stop services: docker-compose down"
