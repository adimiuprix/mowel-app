/**
 * Prisma Database Seeder
 * Run: npx prisma db seed
 */

import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

const connectionString = process.env.DATABASE_URL || 'postgresql://root:root@localhost:5432/mowel_db?schema=public'
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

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
