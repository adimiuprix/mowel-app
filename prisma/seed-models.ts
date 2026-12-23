/**
 * Seed Models Data
 * Run: npx tsx prisma/seed-models.ts
 */

import { prisma } from '../lib/prisma'

const MODELS = [
  // OpenAI
  {
    name: 'gpt-4-turbo',
    displayName: 'GPT-4 Turbo',
    provider: 'OpenAI',
    category: 'text',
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
    category: 'text',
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
    category: 'text',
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
    category: 'text',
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
    category: 'text',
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
    name: 'gemini-pro',
    displayName: 'Gemini Pro',
    provider: 'Google',
    category: 'text',
    description: 'Google\'s most capable model',
    inputPrice: 500,
    outputPrice: 1500,
    contextWindow: 32768,
    maxOutput: 8192,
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
    category: 'text',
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
]

async function main() {
  console.log('Seeding models...')
  
  for (const model of MODELS) {
    const existing = await prisma.model.findUnique({
      where: { name: model.name },
    })
    
    if (existing) {
      console.log(`Model ${model.name} already exists, updating...`)
      await prisma.model.update({
        where: { name: model.name },
        data: model,
      })
    } else {
      console.log(`Creating model ${model.name}...`)
      await prisma.model.create({
        data: model,
      })
    }
  }
  
  console.log(`✓ Seeded ${MODELS.length} models`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
