/**
 * Model Operations
 * Functions untuk manage AI models
 */

import { prisma } from '@/lib/prisma'

/**
 * Get all active and available models
 */
export async function getAvailableModels() {
  return await prisma.model.findMany({
    where: {
      isActive: true,
      isAvailable: true,
    },
    include: {
      provider: true,
    },
    orderBy: [
      { provider: { name: 'asc' } },
      { displayName: 'asc' },
    ],
  })
}

/**
 * Get model by name
 */
export async function getModelByName(name: string) {
  return await prisma.model.findUnique({
    where: { name },
    include: {
      provider: true,
    },
  })
}

/**
 * Get model by ID
 */
export async function getModelById(id: string) {
  return await prisma.model.findUnique({
    where: { id },
    include: {
      provider: true,
    },
  })
}

/**
 * Get models by provider name or slug
 */
export async function getModelsByProvider(provider: string) {
  return await prisma.model.findMany({
    where: {
      provider: {
        OR: [
          { slug: provider.toLowerCase() },
          { name: { equals: provider, mode: 'insensitive' } },
        ],
      },
      isActive: true,
      isAvailable: true,
    },
    include: {
      provider: true,
    },
    orderBy: { displayName: 'asc' },
  })
}

/**
 * Get models by category
 */
export async function getModelsByCategory(category: string) {
  return await prisma.model.findMany({
    where: {
      category: {
        has: category,
      },
      isActive: true,
      isAvailable: true,
    },
    include: {
      provider: true,
    },
    orderBy: { displayName: 'asc' },
  })
}

/**
 * Calculate estimated cost for tokens
 */
export function calculateCost(model: { inputPrice: number; outputPrice: number }, inputTokens: number, outputTokens: number) {
  const inputCostIdr = Math.round((inputTokens / 1_000_000) * model.inputPrice)
  const outputCostIdr = Math.round((outputTokens / 1_000_000) * model.outputPrice)
  const totalCostIdr = inputCostIdr + outputCostIdr
  
  return {
    inputCostIdr,
    outputCostIdr,
    totalCostIdr,
  }
}

/**
 * Estimate cost before API call (conservative)
 */
export function estimateCost(model: { inputPrice: number; outputPrice: number }, estimatedInputTokens: number, estimatedOutputTokens: number = 0) {
  // Add 10% buffer for safety
  const bufferMultiplier = 1.1
  
  return calculateCost(
    model,
    Math.ceil(estimatedInputTokens * bufferMultiplier),
    Math.ceil(estimatedOutputTokens * bufferMultiplier)
  )
}

/**
 * Get all models (admin)
 */
export async function getAllModels() {
  return await prisma.model.findMany({
    include: {
      provider: true,
    },
    orderBy: [
      { provider: { name: 'asc' } },
      { displayName: 'asc' },
    ],
  })
}

/**
 * Update model availability (admin)
 */
export async function updateModelAvailability(modelId: string, isAvailable: boolean) {
  return await prisma.model.update({
    where: { id: modelId },
    data: { isAvailable },
  })
}

/**
 * Update model pricing (admin)
 */
export async function updateModelPricing(modelId: string, inputPrice: number, outputPrice: number) {
  return await prisma.model.update({
    where: { id: modelId },
    data: {
      inputPrice,
      outputPrice,
    },
  })
}
