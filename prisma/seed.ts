/**
 * Prisma Database Seeder
 * Run: npx prisma db seed
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Seed Users
  const user1 = await prisma.user.upsert({
    where: { email: 'admin@mowel.app' },
    update: {},
    create: {
      email: 'admin@mowel.app',
      name: 'Admin User',
    },
  })

  const user2 = await prisma.user.upsert({
    where: { email: 'user@mowel.app' },
    update: {},
    create: {
      email: 'user@mowel.app',
      name: 'Test User',
    },
  })

  console.log('✅ Seeding completed!')
  console.log({ user1, user2 })
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
