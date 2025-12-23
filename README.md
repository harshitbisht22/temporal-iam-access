# ⏱️ Time-Based AWS Access Manager

A modern web application for managing temporary AWS IAM policy access with automatic expiration. Built with Next.js and MongoDB.

## 🌟 Features

- **User-Friendly Interface**: Select IAM users and policies from intuitive dropdowns
- **Flexible Duration**: Choose from presets (1h, 3h, 4h, 8h, 24h) or set custom duration
- **Automatic Expiration**: MongoDB TTL automatically removes expired grants
- **Real-Time Dashboard**: View active grants with countdown timers
- **Manual Revoke**: Instantly revoke access before expiration
- **Auto-Refresh**: Dashboard updates every 30 seconds
- **Premium UI**: Modern dark mode with glassmorphism and smooth animations

## 🏗️ Architecture

```
┌─────────────┐
│   Next.js   │  Frontend + Backend API Routes
│   App       │
└──────┬──────┘
       │
       ├─────► MongoDB (Grants Storage + TTL)
       │
       └─────► AWS IAM (Policy Attach/Detach)
```

### How It Works

1. **Grant Creation**: User selects an IAM user, policy, and duration
2. **Policy Attachment**: AWS SDK attaches the policy to the user
3. **Database Storage**: Grant details stored in MongoDB with expiration time
4. **Automatic Cleanup**: MongoDB TTL index automatically deletes expired documents
5. **Manual Cleanup**: Periodic cleanup job detaches policies from IAM

## 📋 Prerequisites

- Node.js 18+ installed
- MongoDB running (local or cloud)
- AWS account with IAM permissions:
  - `iam:ListUsers`
  - `iam:ListPolicies`
  - `iam:AttachUserPolicy`
  - `iam:DetachUserPolicy`
  - `iam:ListAttachedUserPolicies`

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/time-based-access

# AWS Configuration
AWS_REGION=us-east-1
```

### 3. AWS Credentials

The application will use AWS credentials in this order:
1. Environment variables (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`)
2. AWS credentials file (`~/.aws/credentials`)
3. IAM role (if running on EC2/ECS)

### 4. Start MongoDB

If using local MongoDB:
```bash
mongod
```

Or use your organization's MongoDB and update `MONGODB_URI` in `.env`

### 5. Run the Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📖 Usage Guide

### Granting Access

1. Select an IAM user from the dropdown
2. Choose a policy (AWS managed or customer managed)
3. Select duration using preset buttons (3h, 4h, etc.)
4. Click "Grant Access"
5. The policy is immediately attached to the user

### Viewing Active Grants

- The dashboard shows all active grants
- Color-coded time remaining:
  - 🟢 Green: > 2 hours remaining
  - 🟡 Yellow: 1-2 hours remaining
  - 🔴 Red: < 1 hour or expired
- Auto-refreshes every 30 seconds

### Revoking Access

- Click the "Revoke" button next to any grant
- Policy is immediately detached from the user
- Grant status updated to "revoked"

### Automatic Expiration

- MongoDB TTL automatically deletes expired grant documents
- Run cleanup endpoint to detach policies from IAM:
  ```bash
  curl -X POST http://localhost:3000/api/cleanup
  ```
- Consider setting up a cron job to call `/api/cleanup` every hour

## 🔒 Security Considerations

### Production Deployment

1. **Authentication**: Add authentication (NextAuth.js, Auth0, etc.)
2. **Authorization**: Implement role-based access control
3. **HTTPS**: Always use HTTPS in production
4. **Audit Logging**: Log all grant/revoke operations
5. **Rate Limiting**: Prevent abuse of API endpoints
6. **Environment Variables**: Use secrets management (AWS Secrets Manager, etc.)

### MongoDB Security

- Enable authentication on MongoDB
- Use connection string with credentials
- Restrict network access to MongoDB

### AWS Security

- Use IAM roles instead of access keys when possible
- Follow principle of least privilege
- Enable CloudTrail for audit logging
- Set up SNS notifications for policy changes

## 🛠️ Maintenance

### Cleanup Job

Set up a cron job to periodically clean up expired grants:

```bash
# Add to crontab (runs every hour)
0 * * * * curl -X POST http://localhost:3000/api/cleanup
```

Or use a monitoring service like UptimeRobot to call the endpoint.

### Database Backup

Regularly backup your MongoDB database:

```bash
mongodump --db time-based-access --out /backup/path
```

## 🐛 Troubleshooting

### "Failed to list IAM users"
- Check AWS credentials are configured correctly
- Verify IAM permissions are granted
- Check AWS region in `.env`

### "Failed to connect to MongoDB"
- Ensure MongoDB is running
- Verify `MONGODB_URI` in `.env`
- Check network connectivity

### Policies not auto-expiring
- MongoDB TTL index runs every 60 seconds
- Check TTL index exists: `db.grants.getIndexes()`
- Manually trigger cleanup: `POST /api/cleanup`

## 📝 API Endpoints

- `GET /api/users` - List IAM users
- `GET /api/policies` - List IAM policies
- `GET /api/grants` - List active grants
- `POST /api/grants` - Create new grant
- `DELETE /api/grants?id={id}` - Revoke grant
- `POST /api/cleanup` - Cleanup expired grants

## 🎨 Customization

### Change Duration Presets

Edit `app/components/GrantAccessForm.js`:

```javascript
const durationPresets = [
  { label: '30 Min', value: 0.5 },
  { label: '2 Hours', value: 2 },
  // Add more...
];
```

### Modify UI Theme

Edit CSS variables in `app/globals.css`:

```css
:root {
  --accent-primary: #6366f1;  /* Change primary color */
  --accent-secondary: #8b5cf6; /* Change secondary color */
}
```

## 📄 License

MIT License - feel free to use this project for your organization.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.
