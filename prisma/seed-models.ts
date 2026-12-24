/**
 * Seed Models Data
 * This module is imported by seed.ts (not meant to run standalone)
 */
import { PrismaClient } from '@prisma/client'

const MODELS = [
  // OpenAI
  {
    name: 'gpt-4-turbo',
    displayName: 'GPT-4 Turbo',
    provider: 'OpenAI',
    category: 'text' as const,
    description: 'Most capable GPT-4 model',
    inputPrice: 10000, // per 1M tokens
    outputPrice: 30000,
    contextWindow: 128000,
    maxOutput: 4096,
    supportsVision: true,
    supportsFunction: true,
    supportsStreaming: true,
    isActive: true,
    isAvailable: true,
  },
  {
    name: 'gpt-3.5-turbo',
    displayName: 'GPT-3.5 Turbo',
    provider: 'OpenAI',
    category: 'text' as const,
    description: 'Fast and cost-effective',
    inputPrice: 500,
    outputPrice: 1500,
    contextWindow: 16385,
    maxOutput: 4096,
    supportsFunction: true,
    supportsStreaming: true,
    isActive: true,
    isAvailable: true,
  },
  // Anthropic
  {
    name: 'claude-3-opus',
    displayName: 'Claude 3 Opus',
    provider: 'Anthropic',
    category: 'text' as const,
    description: 'Most powerful Claude model',
    inputPrice: 15000,
    outputPrice: 75000,
    contextWindow: 200000,
    maxOutput: 4096,
    supportsVision: true,
    supportsStreaming: true,
    isActive: true,
    isAvailable: true,
  },
  {
    name: 'claude-3-sonnet',
    displayName: 'Claude 3 Sonnet',
    provider: 'Anthropic',
    category: 'text' as const,
    description: 'Balanced performance and cost',
    inputPrice: 3000,
    outputPrice: 15000,
    contextWindow: 200000,
    maxOutput: 4096,
    supportsVision: true,
    supportsStreaming: true,
    isActive: true,
    isAvailable: true,
  },
  {
    name: 'claude-3-haiku',
    displayName: 'Claude 3 Haiku',
    provider: 'Anthropic',
    category: 'text' as const,
    description: 'Fast and cost-effective',
    inputPrice: 250,
    outputPrice: 1250,
    contextWindow: 200000,
    maxOutput: 4096,
    supportsStreaming: true,
    isActive: true,
    isAvailable: true,
  },
  // Google
  {
    name: 'gemini-1.5-pro',
    displayName: 'Gemini 1.5 Pro',
    provider: 'Google',
    category: 'text' as const,
    description: 'Google\'s most capable model with long context',
    inputPrice: 3500,
    outputPrice: 10500,
    contextWindow: 2000000,
    maxOutput: 8192,
    supportsVision: true,
    supportsFunction: true,
    supportsStreaming: true,
    isActive: true,
    isAvailable: true,
  },
  {
    name: 'gemini-1.5-flash',
    displayName: 'Gemini 1.5 Flash',
    provider: 'Google',
    category: 'text' as const,
    description: 'Fast and efficient for high-volume tasks',
    inputPrice: 75,
    outputPrice: 300,
    contextWindow: 1000000,
    maxOutput: 8192,
    supportsVision: true,
    supportsFunction: true,
    supportsStreaming: true,
    isActive: true,
    isAvailable: true,
  },
  // DeepSeek
  {
    name: 'deepseek-chat',
    displayName: 'DeepSeek Chat',
    provider: 'DeepSeek',
    category: 'text' as const,
    description: 'High performance at low cost',
    inputPrice: 140,
    outputPrice: 280,
    contextWindow: 32000,
    maxOutput: 4096,
    supportsFunction: true,
    supportsStreaming: true,
    isActive: true,
    isAvailable: true,
  },
  // Image Generation
  {
    name: 'dall-e-3',
    displayName: 'DALL-E 3',
    provider: 'OpenAI',
    category: 'image' as const,
    description: 'Latest image generation model from OpenAI',
    inputPrice: 40000,
    outputPrice: 0,
    contextWindow: null,
    maxOutput: null,
    supportsVision: false,
    supportsFunction: false,
    supportsStreaming: false,
    isActive: true,
    isAvailable: true,
  },
]

export async function seedModels(prisma: PrismaClient) {
  console.log('📦 Seeding models...')
  
  let created = 0
  let updated = 0
  
  for (const model of MODELS) {
    const existing = await prisma.model.findUnique({
      where: { name: model.name },
    })
    
    if (existing) {
      await prisma.model.update({
        where: { name: model.name },
        data: model,
      })
      updated++
    } else {
      await prisma.model.create({
        data: model,
      })
      created++
    }
  }
  
  console.log(`   ✓ Created ${created} models, updated ${updated} models`)
  return { created, updated, total: MODELS.length }
}
