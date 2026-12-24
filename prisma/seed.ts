/**
 * Prisma Database Seeder
 * Run: npx prisma db seed
 * 
 * This is the main orchestrator that imports and runs all seed modules
 */
import { config } from 'dotenv'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import { seedUsers } from './seed-users'
import { seedProviders } from './seed-providers'
import { seedModels } from './seed-models'
import { seedTokenPackages } from './seed-token-packages'

// Load environment variables
config({ path: '.env.local' })

const connectionString = process.env.DATABASE_URL || 'postgresql://root:root@localhost:5432/mowel_db?schema=public'
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('🌱 Starting database seeding...')
  console.log('')
  
  try {
    // Seed users
    const users = await seedUsers(prisma)
    
    // Seed providers (must come before models)
    const providers = await seedProviders(prisma)
    
    // Seed models
    const models = await seedModels(prisma)
    
    // Seed token packages
    const packages = await seedTokenPackages(prisma)
    
    console.log('')
    console.log('✅ Seeding completed successfully!')
    console.log('')
    console.log('Summary:')
    console.log(`   Users: ${users.length}`)
    console.log(`   Providers: ${providers.length}`)
    console.log(`   Models: ${models.total} (${models.created} created, ${models.updated} updated)`)
    console.log(`   Token Packages: ${packages.length}`)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    throw error
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
