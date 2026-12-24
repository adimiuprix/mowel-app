/**
 * Seed Providers Data
 * This module is imported by seed.ts (not meant to run standalone)
 */
import { PrismaClient } from '@prisma/client'

const PROVIDERS = [
  {
    name: 'OpenAI',
    displayName: 'OpenAI',
    slug: 'openai',
    description: 'Leading AI research company behind ChatGPT and GPT models',
    website: 'https://openai.com',
    logoUrl: 'https://cdn.openai.com/openai-avatar.png',
    apiBaseUrl: 'https://api.openai.com/v1',
    isActive: true,
    isAvailable: true,
  },
  {
    name: 'Anthropic',
    displayName: 'Anthropic',
    slug: 'anthropic',
    description: 'AI safety company behind Claude AI assistant',
    website: 'https://anthropic.com',
    logoUrl: 'https://www.anthropic.com/_next/image?url=%2Fimages%2Ficons%2Fanthropic-icon-500x500.png&w=48&q=75',
    apiBaseUrl: 'https://api.anthropic.com/v1',
    isActive: true,
    isAvailable: true,
  },
  {
    name: 'Google',
    displayName: 'Google AI',
    slug: 'google',
    description: 'Google\'s AI division with Gemini models',
    website: 'https://ai.google',
    logoUrl: 'https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg',
    apiBaseUrl: 'https://generativelanguage.googleapis.com/v1',
    isActive: true,
    isAvailable: true,
  },
  {
    name: 'DeepSeek',
    displayName: 'DeepSeek',
    slug: 'deepseek',
    description: 'Chinese AI company with cost-effective models',
    website: 'https://www.deepseek.com',
    logoUrl: 'https://assets.deepseek.com/logo/logo-dark.png',
    apiBaseUrl: 'https://api.deepseek.com/v1',
    isActive: true,
    isAvailable: true,
  },
]

export async function seedProviders(prisma: PrismaClient) {
  console.log('🏢 Seeding providers...')
  
  const results = await Promise.all(
    PROVIDERS.map((provider) =>
      prisma.provider.upsert({
        where: { slug: provider.slug },
        update: provider,
        create: provider,
      })
    )
  )
  
  console.log(`   ✓ Seeded ${results.length} providers`)
  return results
}
