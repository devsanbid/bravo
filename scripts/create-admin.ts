import dbConnect from '../src/lib/mongodb'
import User from '../src/models/User'

interface AdminCredentials {
  email: string
  password: string
  name?: string
}

class AdminAccountCreator {
  private async validateCredentials(credentials: AdminCredentials): Promise<void> {
    if (!credentials.email || !credentials.password) {
      throw new Error('Email and password are required')
    }

    if (credentials.password.length < 6) { throw new Error('Password must be at least 6 characters long') }

    const emailRegex = /^\S+@\S+\.\S+$/
    if (!emailRegex.test(credentials.email)) {
      throw new Error('Please provide a valid email address')
    }
  }

  private async checkExistingUser(email: string): Promise<void> {
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      throw new Error(`User with email ${email} already exists`)
    }
  }

  async createAdminAccount(credentials: AdminCredentials): Promise<void> {
    try {
      await this.validateCredentials(credentials)
      await dbConnect()
      await this.checkExistingUser(credentials.email)

      const adminUser = new User({
        name: credentials.name || 'Administrator',
        email: credentials.email,
        password: credentials.password,
        role: 'admin',
        isActive: true
      })

      await adminUser.save()
      console.log('✅ Admin account created successfully!')
      console.log(`📧 Email: ${credentials.email}`)
      console.log(`👤 Name: ${adminUser.name}`)
      console.log(`🔑 Role: ${adminUser.role}`)
      console.log(`📅 Created: ${adminUser.createdAt}`)

    } catch (error: any) {
      console.error('❌ Error creating admin account:', error.message)
      throw error
    }
  }
}

async function main() {
  const adminCredentials: AdminCredentials = {
    email: 'admin@gmail.com',
    password: 'admin123',
    name: 'System Administrator'
  }

  const creator = new AdminAccountCreator()

  try {
    console.log('🚀 Starting admin account creation...')
    await creator.createAdminAccount(adminCredentials)
    console.log('🎉 Admin account setup completed!')
    process.exit(0)
  } catch (error: any) {
    console.error('💥 Failed to create admin account:', error.message)
    process.exit(1)
  }
}

if (require.main === module) {
  main()
}

export { AdminAccountCreator }
export type { AdminCredentials }
