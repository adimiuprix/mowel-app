/**
 * API Key Operations
 * Functions untuk manage API keys
 */

import { prisma } from '@/lib/prisma'
import { randomBytes } from 'crypto'

/**
 * Generate random API key
 * Format: mowel_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxx (32 chars random)
 */
export function generateApiKey(env: 'live' | 'test' = 'live'): string {
  const prefix = `mowel_${env}_`
  const random = randomBytes(16).toString('hex') // 32 chars
  return prefix + random
}

/**
 * Get key prefix for display (first 8 chars)
 */
export function getKeyPrefix(key: string): string {
  return key.substring(0, 8)
}

/**
 * Create new API key for user
 */
export async function createApiKey(userId: string, name: string, env: 'live' | 'test' = 'live') {
  const key = generateApiKey(env)
  const keyPrefix = getKeyPrefix(key)
  
  return await prisma.apiKey.create({
    data: {
      userId,
      name,
      key,
      keyPrefix,
      isActive: true,
    },
  })
}

/**
 * Get all API keys for user
 */
export async function getUserApiKeys(userId: string) {
  return await prisma.apiKey.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  })
}

/**
 * Get API key by key string (for validation)
 */
export async function getApiKeyByKey(key: string) {
  return await prisma.apiKey.findUnique({
    where: { key },
    include: { user: true },
  })
}

/**
 * Validate API key and get user
 * Returns user if key is valid and active, null otherwise
 */
export async function validateApiKey(key: string) {
  const apiKey = await getApiKeyByKey(key)
  
  if (!apiKey || !apiKey.isActive) {
    return null
  }
  
  // Update last used timestamp
  await prisma.apiKey.update({
    where: { id: apiKey.id },
    data: { lastUsedAt: new Date() },
  })
  
  return apiKey.user
}

/**
 * Deactivate API key
 */
export async function deactivateApiKey(keyId: string, userId: string) {
  return await prisma.apiKey.updateMany({
    where: {
      id: keyId,
      userId, // Ensure user owns this key
    },
    data: { isActive: false },
  })
}

/**
 * Delete API key
 */
export async function deleteApiKey(keyId: string, userId: string) {
  return await prisma.apiKey.deleteMany({
    where: {
      id: keyId,
      userId, // Ensure user owns this key
    },
  })
}

/**
 * Reactivate API key
 */
export async function reactivateApiKey(keyId: string, userId: string) {
  return await prisma.apiKey.updateMany({
    where: {
      id: keyId,
      userId,
    },
    data: { isActive: true },
  })
}
