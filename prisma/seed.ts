/**
 * Prisma Database Seeder
 * Run: npx prisma db seed
 */

import { config } from 'dotenv'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

// Load environment variables
config({ path: '.env.local' })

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

  // Seed Models - OpenAI
  const gpt4Turbo = await prisma.model.upsert({
    where: { name: 'gpt-4-turbo' },
    update: {},
    create: {
      name: 'gpt-4-turbo',
      displayName: 'GPT-4 Turbo',
      provider: 'openai',
      category: 'text',
      description: 'Most capable GPT-4 model with vision, function calling, and JSON mode',
      inputPrice: 10.0,
      outputPrice: 30.0,
      contextWindow: 128000,
      maxOutput: 4096,
      supportsVision: true,
      supportsFunction: true,
      supportsStreaming: true,
      isActive: true,
      isAvailable: true,
    },
  })

  const gpt35Turbo = await prisma.model.upsert({
    where: { name: 'gpt-3.5-turbo' },
    update: {},
    create: {
      name: 'gpt-3.5-turbo',
      displayName: 'GPT-3.5 Turbo',
      provider: 'openai',
      category: 'text',
      description: 'Fast and affordable model for simple tasks',
      inputPrice: 0.5,
      outputPrice: 1.5,
      contextWindow: 16385,
      maxOutput: 4096,
      supportsVision: false,
      supportsFunction: true,
      supportsStreaming: true,
      isActive: true,
      isAvailable: true,
    },
  })

  // Seed Models - Anthropic
  const claude3Opus = await prisma.model.upsert({
    where: { name: 'claude-3-opus' },
    update: {},
    create: {
      name: 'claude-3-opus',
      displayName: 'Claude 3 Opus',
      provider: 'anthropic',
      category: 'text',
      description: 'Most capable Claude model for complex tasks',
      inputPrice: 15.0,
      outputPrice: 75.0,
      contextWindow: 200000,
      maxOutput: 4096,
      supportsVision: true,
      supportsFunction: true,
      supportsStreaming: true,
      isActive: true,
      isAvailable: true,
    },
  })

  const claude3Sonnet = await prisma.model.upsert({
    where: { name: 'claude-3-sonnet' },
    update: {},
    create: {
      name: 'claude-3-sonnet',
      displayName: 'Claude 3 Sonnet',
      provider: 'anthropic',
      category: 'text',
      description: 'Balanced performance and speed',
      inputPrice: 3.0,
      outputPrice: 15.0,
      contextWindow: 200000,
      maxOutput: 4096,
      supportsVision: true,
      supportsFunction: true,
      supportsStreaming: true,
      isActive: true,
      isAvailable: true,
    },
  })

  const claude3Haiku = await prisma.model.upsert({
    where: { name: 'claude-3-haiku' },
    update: {},
    create: {
      name: 'claude-3-haiku',
      displayName: 'Claude 3 Haiku',
      provider: 'anthropic',
      category: 'text',
      description: 'Fastest and most affordable Claude model',
      inputPrice: 0.25,
      outputPrice: 1.25,
      contextWindow: 200000,
      maxOutput: 4096,
      supportsVision: true,
      supportsFunction: false,
      supportsStreaming: true,
      isActive: true,
      isAvailable: true,
    },
  })

  // Seed Models - Google
  const gemini15Pro = await prisma.model.upsert({
    where: { name: 'gemini-1.5-pro' },
    update: {},
    create: {
      name: 'gemini-1.5-pro',
      displayName: 'Gemini 1.5 Pro',
      provider: 'google',
      category: 'text',
      description: 'Google\'s most capable model with long context',
      inputPrice: 3.5,
      outputPrice: 10.5,
      contextWindow: 2000000,
      maxOutput: 8192,
      supportsVision: true,
      supportsFunction: true,
      supportsStreaming: true,
      isActive: true,
      isAvailable: true,
    },
  })

  const geminiFlash = await prisma.model.upsert({
    where: { name: 'gemini-1.5-flash' },
    update: {},
    create: {
      name: 'gemini-1.5-flash',
      displayName: 'Gemini 1.5 Flash',
      provider: 'google',
      category: 'text',
      description: 'Fast and efficient for high-volume tasks',
      inputPrice: 0.075,
      outputPrice: 0.3,
      contextWindow: 1000000,
      maxOutput: 8192,
      supportsVision: true,
      supportsFunction: true,
      supportsStreaming: true,
      isActive: true,
      isAvailable: true,
    },
  })

  // Seed Models - Image Generation
  const dalle3 = await prisma.model.upsert({
    where: { name: 'dall-e-3' },
    update: {},
    create: {
      name: 'dall-e-3',
      displayName: 'DALL-E 3',
      provider: 'openai',
      category: 'image',
      description: 'Latest image generation model from OpenAI',
      inputPrice: 40.0,
      outputPrice: 0.0,
      contextWindow: null,
      maxOutput: null,
      supportsVision: false,
      supportsFunction: false,
      supportsStreaming: false,
      isActive: true,
      isAvailable: true,
    },
  })

  // Seed Token Packages (dari QUOTA_OPTIONS di UI)
  const packages = await Promise.all([
    prisma.tokenPackage.upsert({
      where: { slug: 'quota-25k' },
      update: {},
      create: {
        slug: 'quota-25k',
        name: 'Kuota 1,25M Token',
        tokenCount: 1250000,
        tokenLabel: '1.250.000 Token',
        tokenCompact: '1,25M',
        priceIdr: 25000,
        subtitle: 'Uji coba endpoint & prompt awal',
        isActive: true,
        isPopular: false,
        sortOrder: 1,
        validityDays: 30,
      },
    }),
    prisma.tokenPackage.upsert({
      where: { slug: 'quota-50k' },
      update: {},
      create: {
        slug: 'quota-50k',
        name: 'Kuota 2,5M Token',
        tokenCount: 2500000,
        tokenLabel: '2.500.000 Token',
        tokenCompact: '2,5M',
        priceIdr: 50000,
        subtitle: 'Eksplorasi & tugas harian ringan',
        isActive: true,
        isPopular: false,
        sortOrder: 2,
        validityDays: 30,
      },
    }),
    prisma.tokenPackage.upsert({
      where: { slug: 'quota-100k' },
      update: {},
      create: {
        slug: 'quota-100k',
        name: 'Kuota 5M Token',
        tokenCount: 5000000,
        tokenLabel: '5.000.000 Token',
        tokenCompact: '5M',
        priceIdr: 100000,
        subtitle: 'Paling sering dipilih untuk coding',
        isActive: true,
        isPopular: true,
        sortOrder: 3,
        validityDays: 30,
      },
    }),
    prisma.tokenPackage.upsert({
      where: { slug: 'quota-250k' },
      update: {},
      create: {
        slug: 'quota-250k',
        name: 'Kuota 12,5M Token',
        tokenCount: 12500000,
        tokenLabel: '12.500.000 Token',
        tokenCompact: '12,5M',
        priceIdr: 250000,
        subtitle: 'Sesi coding agent & API intensif',
        isActive: true,
        isPopular: false,
        sortOrder: 4,
        validityDays: 30,
      },
    }),
    prisma.tokenPackage.upsert({
      where: { slug: 'quota-500k' },
      update: {},
      create: {
        slug: 'quota-500k',
        name: 'Kuota 25M Token',
        tokenCount: 25000000,
        tokenLabel: '25.000.000 Token',
        tokenCompact: '25M',
        priceIdr: 500000,
        subtitle: 'Trafik aplikasi produksi & multi-model',
        isActive: true,
        isPopular: false,
        sortOrder: 5,
        validityDays: 30,
      },
    }),
    prisma.tokenPackage.upsert({
      where: { slug: 'quota-1000k' },
      update: {},
      create: {
        slug: 'quota-1000k',
        name: 'Kuota 50M Token',
        tokenCount: 50000000,
        tokenLabel: '50.000.000 Token',
        tokenCompact: '50M',
        priceIdr: 1000000,
        subtitle: 'Beban kerja tim & skala tinggi',
        isActive: true,
        isPopular: false,
        sortOrder: 6,
        validityDays: 30,
      },
    }),
  ])

  console.log('✅ Seeding completed!')
  console.log({ 
    users: { user1, user2 },
    models: { 
      gpt4Turbo, 
      gpt35Turbo, 
      claude3Opus, 
      claude3Sonnet, 
      claude3Haiku,
      gemini15Pro,
      geminiFlash,
      dalle3
    },
    tokenPackages: packages.length
  })
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
