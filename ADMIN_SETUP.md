# 🔐 Admin Account Setup Guide

Quick guide to create an administrative account for the Bravo application.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
bun install
```

### 2. Configure Environment
Ensure your `.env.local` file contains:
```env
MONGODB_URI=your_mongodb_connection_string
```

### 3. Create Admin Account
```bash
bun run create-admin
```

### 4. Login Credentials
After successful creation, use these credentials to login:
- **Email**: `admin@gmail.com`
- **Password**: `admin123`
- **Role**: `admin`

## ✅ Success Output
You should see output similar to:
```
🚀 Starting admin account creation...
✅ Admin account created successfully!
📧 Email: admin@gmail.com
👤 Name: System Administrator
🔑 Role: admin
📅 Created: 2024-01-XX...
🎉 Admin account setup completed!
```

## 🔒 Security Notes

- Password is automatically hashed with bcryptjs (12 salt rounds)
- Script prevents duplicate admin accounts
- Change default credentials in production
- Run this script only once during initial setup

## 🛠️ Troubleshooting

**MongoDB Connection Error?**
- Check your `MONGODB_URI` environment variable
- Ensure MongoDB service is running

**User Already Exists?**
- Admin account already created
- Use different email or check existing users

**Permission Errors?**
- Ensure proper file permissions
- Run with appropriate user privileges

## 📚 More Information

For detailed documentation, see `scripts/README.md`