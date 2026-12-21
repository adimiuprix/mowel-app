/**
 * Database Connection Test Utility
 * Run: npx tsx lib/db/test-connection.ts
 */

import prisma from '@/lib/prisma'

async function testConnection() {
  try {
    console.log('🔍 Testing database connection...\n')

    // Test connection
    await prisma.$connect()
    console.log('✅ Database connected successfully!')

    // Test query
    const userCount = await prisma.user.count()
    console.log(`📊 Total users in database: ${userCount}`)

    // Get database info
    const result = await prisma.$queryRaw`SELECT version()`
    console.log('🗄️  Database version:', result)

    console.log('\n✨ All tests passed!')
  } catch (error) {
    console.error('❌ Connection test failed:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

testConnection()
