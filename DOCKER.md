# Docker Deployment Guide

## ✅ Minimal Requirements

### 1. **System Requirements**

To run this Dockerized application, you need:

- **Docker Desktop** (or Docker Engine):
  - **Mac**: [Docker Desktop for Mac](https://docs.docker.com/desktop/install/mac-install/)
  - **Windows**: [Docker Desktop for Windows](https://docs.docker.com/desktop/install/windows-install/) (with WSL2)
  - **Linux**: [Docker Engine](https://docs.docker.com/engine/install/) + Docker Compose
  - Minimum 4GB RAM allocated to Docker (8GB recommended)
  - At least 5GB free disk space

- **Docker Compose**: Usually included with Docker Desktop, or install separately on Linux

### 2. **AWS IAM Permissions Required**

For the application to manage time-based access policies, the AWS IAM user needs these **minimal permissions**:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "iam:GetUser",
        "iam:ListUsers",
        "iam:ListAttachedUserPolicies",
        "iam:AttachUserPolicy",
        "iam:DetachUserPolicy",
        "iam:CreatePolicy",
        "iam:GetPolicy",
        "iam:GetPolicyVersion",
        "iam:ListPolicyVersions"
      ],
      "Resource": "*"
    }
  ]
}
```

> [!IMPORTANT]
> If you want to restrict to specific users, replace `"Resource": "*"` with specific ARNs:
> ```json
> "Resource": [
>   "arn:aws:iam::YOUR_ACCOUNT_ID:user/*",
>   "arn:aws:iam::YOUR_ACCOUNT_ID:policy/*"
> ]
> ```

### 3. **What You DON'T Need**

Users **do NOT need**:
- ❌ Root/sudo access (Docker Desktop handles this)
- ❌ MongoDB installed locally (runs in container)
- ❌ Node.js installed locally (runs in container)
- ❌ Any npm packages installed (all in container)

## 📦 What's Included

This project now includes Docker configuration files for containerized deployment:

- **Dockerfile**: Multi-stage build for optimized production image
- **.dockerignore**: Excludes unnecessary files from the build
- **docker-compose.yml**: Orchestrates the app and MongoDB services
- **docker-run.sh**: Convenience script to build and run containers

## 🚀 Quick Start

### Using Docker Compose (Recommended)

1. **Set up environment variables**:
   ```bash
   # Create a .env file with your AWS credentials
   cp .env.example .env
   ```
   
   Edit `.env` and add your AWS credentials:
   ```bash
   # MongoDB (handled by docker-compose automatically)
   MONGODB_URI=mongodb://mongodb:27017/time-based-access
   
   # AWS Configuration
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your_access_key_here
   AWS_SECRET_ACCESS_KEY=your_secret_key_here
   ```

2. **Make the run script executable**:
   ```bash
   chmod +x docker-run.sh
   ```

3. **Run the application**:
   ```bash
   ./docker-run.sh
   ```

   Or manually:
   ```bash
   docker-compose up -d
   ```

4. **Verify everything is running**:
   ```bash
   # Check container status
   docker-compose ps
   
   # View logs
   docker-compose logs -f
   
   # Test the application
   curl http://localhost:3000
   ```

5. **Access the application**:
   - App: http://localhost:3000
   - MongoDB: mongodb://localhost:27017

### Using Docker Only

1. **Build the image**:
   ```bash
   docker build -t time-based-access .
   ```

2. **Run the container**:
   ```bash
   docker run -p 3000:3000 \
     -e MONGODB_URI=mongodb://host.docker.internal:27017/time-based-access \
     -e AWS_REGION=us-east-1 \
     -e AWS_ACCESS_KEY_ID=your_key \
     -e AWS_SECRET_ACCESS_KEY=your_secret \
     time-based-access
   ```

## 🛠️ Docker Commands

### View logs
```bash
docker-compose logs -f
```

### Stop services
```bash
docker-compose down
```

### Rebuild and restart
```bash
docker-compose up -d --build
```

### Remove all containers and volumes
```bash
docker-compose down -v
```

## 🌐 Deployment to Cloud Platforms

### Google Cloud Run

1. **Build and push to Google Container Registry**:
   ```bash
   gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/time-based-access
   ```

2. **Deploy to Cloud Run**:
   ```bash
   gcloud run deploy time-based-access \
     --image gcr.io/YOUR_PROJECT_ID/time-based-access \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars MONGODB_URI=your_mongodb_uri,AWS_REGION=us-east-1 \
     --set-secrets AWS_ACCESS_KEY_ID=aws-key:latest,AWS_SECRET_ACCESS_KEY=aws-secret:latest
   ```

### AWS ECS/Fargate

1. **Push to Amazon ECR**:
   ```bash
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com
   docker tag time-based-access:latest YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/time-based-access:latest
   docker push YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/time-based-access:latest
   ```

2. **Create ECS task definition and service** (use AWS Console or CLI)

### Docker Hub

1. **Tag and push**:
   ```bash
   docker tag time-based-access:latest YOUR_USERNAME/time-based-access:latest
   docker push YOUR_USERNAME/time-based-access:latest
   ```

## 📝 Environment Variables

The following environment variables are required:

- `MONGODB_URI`: MongoDB connection string
- `AWS_REGION`: AWS region (default: us-east-1)
- `AWS_ACCESS_KEY_ID`: AWS access key
- `AWS_SECRET_ACCESS_KEY`: AWS secret key

## 🔧 Troubleshooting

### Docker permission errors (Linux only)
If Docker commands fail with permission errors:
```bash
# Add user to docker group
sudo usermod -aG docker $USER

# Log out and back in for changes to take effect
# Or run: newgrp docker
```

### Container won't start
```bash
# View detailed logs
docker-compose logs app

# Check if ports are already in use
lsof -i :3000
lsof -i :27017
```

### MongoDB connection issues
Ensure MongoDB is running and accessible:
```bash
# Check container status
docker-compose ps

# Test MongoDB connection
docker exec -it time-based-access-mongodb mongosh --eval "db.runCommand({ ping: 1 })"
```

### AWS credentials not working
```bash
# Verify environment variables are set
docker-compose exec app env | grep AWS

# Check if .env file exists and has correct values
cat .env
```

### Rebuild from scratch
```bash
# Stop and remove all containers, networks, and volumes
docker-compose down -v

# Remove cached images
docker-compose build --no-cache

# Start fresh
docker-compose up -d
```

## 📊 Image Size Optimization

The Dockerfile uses multi-stage builds to minimize the final image size:
- Base image: Node.js 18 Alpine (~40MB)
- Final image: ~150-200MB (vs ~1GB+ without optimization)

## 🔒 Security Best Practices

- Non-root user (nextjs) runs the application
- Minimal base image (Alpine Linux)
- No unnecessary dependencies in production
- Environment variables for sensitive data
