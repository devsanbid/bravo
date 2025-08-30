# Admin Account Creation Script

This script creates an administrative account for the Bravo application with secure password hashing and proper integration with the existing authentication system.

## Features

- ✅ Secure password hashing using bcryptjs with salt rounds
- ✅ Email validation and duplicate checking
- ✅ Integration with existing User model and MongoDB connection
- ✅ Comprehensive error handling and validation
- ✅ Clear console output with status indicators

## Usage

### Prerequisites

Ensure you have:
1. MongoDB connection configured (MONGODB_URI in environment variables)
2. All dependencies installed (`bun install`)
3. TSX will be installed automatically with dev dependencies

### Running the Script

```bash
# Using the npm script (recommended)
bun run create-admin

# Or directly with tsx
bunx tsx scripts/create-admin.ts
```

### Default Credentials

The script creates an admin account with:
- **Email**: admin@gmail.com
- **Password**: admin123
- **Name**: System Administrator
- **Role**: admin

## Security Features

### Password Security
- Passwords are hashed using bcryptjs with 12 salt rounds
- Pre-save middleware automatically handles password hashing
- Minimum password length validation (6 characters)

### Validation
- Email format validation using regex
- Duplicate email checking before creation
- Required field validation
- Input sanitization and trimming

### Error Handling
- Comprehensive try-catch blocks
- Descriptive error messages
- Graceful exit codes (0 for success, 1 for failure)
- Database connection error handling

## Customization

To create an admin with different credentials, modify the `adminCredentials` object in the `main()` function:

```typescript
const adminCredentials: AdminCredentials = {
  email: 'your-admin@example.com',
  password: 'your-secure-password',
  name: 'Your Admin Name'
}
```

## API Reference

### AdminAccountCreator Class

#### Methods

- `createAdminAccount(credentials: AdminCredentials): Promise<void>`
  - Creates a new admin account with the provided credentials
  - Validates input and checks for existing users
  - Handles password hashing automatically

#### AdminCredentials Interface

```typescript
interface AdminCredentials {
  email: string      // Required: Valid email address
  password: string   // Required: Minimum 6 characters
  name?: string     // Optional: Defaults to 'Administrator'
}
```

## Best Practices

1. **Change Default Credentials**: Always change the default admin credentials in production
2. **Environment Variables**: Store sensitive configuration in environment variables
3. **Run Once**: This script should typically be run only once during initial setup
4. **Backup**: Ensure database backups before running administrative scripts
5. **Access Control**: Limit access to this script in production environments

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Verify MONGODB_URI environment variable is set
   - Check database connectivity
   - Ensure MongoDB service is running

2. **User Already Exists**
   - The script prevents duplicate admin accounts
   - Check existing users in the database
   - Use a different email address

3. **Validation Errors**
   - Ensure email format is valid
   - Check password meets minimum length requirement
   - Verify all required fields are provided

### Debug Mode

For additional debugging information, you can modify the script to include more verbose logging or use Node.js debugging features.

## Integration

This script integrates seamlessly with:
- Next.js authentication system (NextAuth.js)
- MongoDB with Mongoose ODM
- Existing User model and schema
- bcryptjs password hashing

The created admin account can immediately be used to log in through the application's authentication flow.