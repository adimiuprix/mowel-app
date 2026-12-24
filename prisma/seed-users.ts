/**
 * Seed Users Data
 * This module is imported by seed.ts (not meant to run standalone)
 */
import { PrismaClient } from '@prisma/client'

const USERS = [
  {
    email: 'admin@mowel.app',
    name: 'Admin User',
  },
  {
    email: 'user@mowel.app',
    name: 'Test User',
  },
]

export async function seedUsers(prisma: PrismaClient) {
  console.log('👤 Seeding users...')
  
  const results = await Promise.all(
    USERS.map((user) =>
      prisma.user.upsert({
        where: { email: user.email },
        update: {},
        create: user,
      })
    )
  )
  
  console.log(`   ✓ Seeded ${results.length} users`)
  return results
}
