/**
 * Seed Models Data
 * This module is imported by seed.ts (not meant to run standalone)
 */
import { PrismaClient } from '@prisma/client'

const MODELS = [
  // OpenAI Models
  {
    name: 'gpt-4o',
    displayName: 'GPT-4 Omni',
    providerSlug: 'openai', // Will be resolved to providerId
    category: ['text', 'image'],
    description: 'Latest GPT-4 model with vision and multimodal capabilities',
    openRouterModelName: 'openai/gpt-4o',
    inputPrice: 2500,
    outputPrice: 10000,
    contextWindow: 128000,
    maxOutput: 16384,
    supportsVision: true,
    supportsFunction: true,
    supportsStreaming: true,
    isActive: true,
    isAvailable: true,
  },
  {
    name: 'gpt-4o-mini',
    displayName: 'GPT-4 Omni Mini',
    providerSlug: 'openai',
    category: ['text', 'image'],
    description: 'Affordable and fast GPT-4 variant',
    openRouterModelName: 'openai/gpt-4o-mini',
    inputPrice: 150,
    outputPrice: 600,
    contextWindow: 128000,
    maxOutput: 16384,
    supportsVision: true,
    supportsFunction: true,
    supportsStreaming: true,
    isActive: true,
    isAvailable: true,
  },
  {
    name: 'dall-e-3',
    displayName: 'DALL-E 3',
    providerSlug: 'openai',
    category: ['image'],
    description: 'Latest image generation model from OpenAI',
    openRouterModelName: 'openai/dall-e-3',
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
  
  // Anthropic Models
  {
    name: 'claude-sonnet-4',
    displayName: 'Claude Sonnet 4',
    providerSlug: 'anthropic',
    category: ['text', 'image'],
    description: 'Latest Claude model - balanced performance and cost',
    openRouterModelName: 'anthropic/claude-sonnet-4',
    inputPrice: 3000,
    outputPrice: 15000,
    contextWindow: 200000,
    maxOutput: 8192,
    supportsVision: true,
    supportsFunction: true,
    supportsStreaming: true,
    isActive: true,
    isAvailable: true,
  },
  {
    name: 'claude-haiku-4.5',
    displayName: 'Claude Haiku 4.5',
    providerSlug: 'anthropic',
    category: ['text', 'image'],
    description: 'Fast and cost-effective Claude model',
    openRouterModelName: 'anthropic/claude-haiku-4.5',
    inputPrice: 250,
    outputPrice: 1250,
    contextWindow: 200000,
    maxOutput: 8192,
    supportsVision: true,
    supportsFunction: true,
    supportsStreaming: true,
    isActive: true,
    isAvailable: true,
  },
  {
    name: 'claude-opus-4',
    displayName: 'Claude Opus 4',
    providerSlug: 'anthropic',
    category: ['text', 'image'],
    description: 'Most powerful Claude model for complex tasks',
    openRouterModelName: 'anthropic/claude-opus-4',
    inputPrice: 15000,
    outputPrice: 75000,
    contextWindow: 200000,
    maxOutput: 8192,
    supportsVision: true,
    supportsFunction: true,
    supportsStreaming: true,
    isActive: true,
    isAvailable: true,
  },
  
  // Google Models
  {
    name: 'gemini-flash-1.5',
    displayName: 'Gemini 1.5 Flash',
    providerSlug: 'google',
    category: ['text', 'image', 'audio', 'video'],
    description: 'Fast and efficient for high-volume tasks',
    openRouterModelName: 'google/gemini-flash-1.5',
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
  {
    name: 'gemini-pro-1.5',
    displayName: 'Gemini 1.5 Pro',
    providerSlug: 'google',
    category: ['text', 'image', 'audio', 'video'],
    description: 'Google\'s most capable model with long context',
    openRouterModelName: 'google/gemini-pro-1.5',
    inputPrice: 1250,
    outputPrice: 5000,
    contextWindow: 2000000,
    maxOutput: 8192,
    supportsVision: true,
    supportsFunction: true,
    supportsStreaming: true,
    isActive: true,
    isAvailable: true,
  },
  
  // DeepSeek Models
  {
    name: 'deepseek-chat',
    displayName: 'DeepSeek Chat',
    providerSlug: 'deepseek',
    category: ['text'],
    description: 'High performance at low cost',
    openRouterModelName: 'deepseek/deepseek-chat-v2.5',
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

export async function seedModels(prisma: PrismaClient) {
  console.log('📦 Seeding models...')
  
  // Get all providers first to map slug to id
  const providers = await prisma.provider.findMany()
  const providerMap = new Map(providers.map(p => [p.slug, p.id]))
  
  let created = 0
  let updated = 0
  
  for (const modelData of MODELS) {
    const { providerSlug, ...modelFields } = modelData
    
    // Get provider ID from slug
    const providerId = providerMap.get(providerSlug)
    
    if (!providerId) {
      console.warn(`   ⚠️  Provider '${providerSlug}' not found, skipping model '${modelData.name}'`)
      continue
    }
    
    const existing = await prisma.model.findUnique({
      where: { name: modelFields.name },
    })
    
    if (existing) {
      await prisma.model.update({
        where: { name: modelFields.name },
        data: {
          ...modelFields,
          providerId,
        },
      })
      updated++
    } else {
      await prisma.model.create({
        data: {
          ...modelFields,
          providerId,
        },
      })
      created++
    }
  }
  
  console.log(`   ✓ Created ${created} models, updated ${updated} models`)
  return { created, updated, total: MODELS.length }
}
