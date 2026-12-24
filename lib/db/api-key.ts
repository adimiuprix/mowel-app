/**
 * API Key Operations
 * Functions untuk manage user API keys
 */

import { prisma } from '@/lib/prisma'
import crypto from 'crypto'

/**
 * Generate secure API key
 * Format: mowel_live_xxx... or mowel_test_xxx...
 */
export function generateApiKey(mode: 'live' | 'test' = 'live'): string {
  const randomBytes = crypto.randomBytes(32).toString('hex')
  return `mowel_${mode}_${randomBytes}`
}

/**
 * Mask API key for safe display in client
 * e.g. mowel_live_abc2b953...full...b953 -> mowel_live_abc2****...**b953
 */
export function maskApiKey(key: string): string {
  const match = key.match(/^(mowel_(?:live|test)_)(.{4}).*(.{4})$/)
  if (!match) return '****'
  return `${match[1]}${match[2]}****...**${match[3]}`
}

/**
 * Create new API key for user
 */
export async function createApiKey(input: {
  userId: string
  name: string
  mode?: 'live' | 'test'
  expiresAt?: Date | null // null = never expires
  packageId?: number | null // Which package to use, null = use all packages
  hasUnlimitedQuota?: boolean
  quotaLimit?: number | null
  canQueryUserQuota?: boolean
}) {
  const key = generateApiKey(input.mode)
  
  return await prisma.apiKey.create({
    data: {
      userId: input.userId,
      name: input.name,
      key,
      isActive: true,
      expiresAt: input.expiresAt === null ? null : input.expiresAt,
      packageId: input.packageId,
      hasUnlimitedQuota: input.hasUnlimitedQuota ?? false,
      quotaLimit: input.quotaLimit,
      quotaUsed: 0,
      canQueryUserQuota: input.canQueryUserQuota ?? false,
    },
  })
}

/**
 * Create multiple API keys at once (bulk creation)
 */
export async function createApiKeysBulk(input: {
  userId: string
  baseName: string
  quantity: number
  mode?: 'live' | 'test'
  expiresAt?: Date | null
  packageId?: number | null
  hasUnlimitedQuota?: boolean
  quotaLimit?: number | null
  canQueryUserQuota?: boolean
}) {
  const keys = []
  
  for (let i = 0; i < input.quantity; i++) {
    const key = generateApiKey(input.mode)
    
    // Add random suffix if quantity > 1
    const name = input.quantity > 1 
      ? `${input.baseName} #${crypto.randomBytes(3).toString('hex').toUpperCase()}`
      : input.baseName
    
    keys.push({
      userId: input.userId,
      name,
      key,
      isActive: true,
      expiresAt: input.expiresAt === null ? null : input.expiresAt,
      packageId: input.packageId,
      hasUnlimitedQuota: input.hasUnlimitedQuota ?? false,
      quotaLimit: input.quotaLimit,
      quotaUsed: 0,
      canQueryUserQuota: input.canQueryUserQuota ?? false,
    })
  }
  
  // Bulk insert
  return await prisma.apiKey.createMany({
    data: keys,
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
    include: {
      user: true,
    },
  })
}

/**
 * Get API key by ID
 */
export async function getApiKeyById(id: string) {
  return await prisma.apiKey.findUnique({
    where: { id },
  })
}

/**
 * Toggle API key active status
 */
export async function toggleApiKey(id: string) {
  const key = await prisma.apiKey.findUnique({
    where: { id },
  })
  
  if (!key) {
    throw new Error('API key not found')
  }
  
  return await prisma.apiKey.update({
    where: { id },
    data: {
      isActive: !key.isActive,
    },
  })
}

/**
 * Delete API key
 */
export async function deleteApiKey(id: string) {
  return await prisma.apiKey.delete({
    where: { id },
  })
}

/**
 * Update last used timestamp
 */
export async function updateApiKeyLastUsed(id: string) {
  return await prisma.apiKey.update({
    where: { id },
    data: {
      lastUsedAt: new Date(),
    },
  })
}

/**
 * Validate API key
 * Returns key with user data if valid and active
 */
export async function validateApiKey(key: string) {
  const apiKey = await getApiKeyByKey(key)
  
  if (!apiKey) {
    return { valid: false, error: 'Invalid API key' }
  }
  
  if (!apiKey.isActive) {
    return { valid: false, error: 'API key is inactive' }
  }
  
  // Check expiration
  if (apiKey.expiresAt && apiKey.expiresAt <= new Date()) {
    return { valid: false, error: 'API key has expired' }
  }
  
  // Check quota (if not unlimited)
  if (!apiKey.hasUnlimitedQuota && apiKey.quotaLimit) {
    if (apiKey.quotaUsed >= apiKey.quotaLimit) {
      return { valid: false, error: 'API key quota exceeded' }
    }
  }
  
  // Update last used (async, don't wait)
  updateApiKeyLastUsed(apiKey.id).catch(console.error)
  
  return {
    valid: true,
    apiKey,
  }
}

/**
 * Update API key quota usage
 */
export async function updateApiKeyQuotaUsage(keyId: string, tokensUsed: number) {
  return await prisma.apiKey.update({
    where: { id: keyId },
    data: {
      quotaUsed: {
        increment: tokensUsed,
      },
    },
  })
}

/**
 * Get API key usage statistics
 */
export async function getApiKeyUsageStats(keyId: string) {
  // Get the key to access quotaUsed
  const key = await prisma.apiKey.findUnique({
    where: { id: keyId },
    select: {
      quotaUsed: true,
      quotaLimit: true,
      hasUnlimitedQuota: true,
    },
  })
  
  // Aggregate usage from UsageLog table
  const stats = await prisma.usageLog.aggregate({
    where: { apiKeyId: keyId },
    _sum: {
      totalCostIdr: true,
      totalTokens: true,
      inputTokens: true,
      outputTokens: true,
    },
    _count: {
      id: true,
    },
  })
  
  return {
    totalCostIdr: stats._sum.totalCostIdr || 0,
    totalTokens: stats._sum.totalTokens || 0,
    inputTokens: stats._sum.inputTokens || 0,
    outputTokens: stats._sum.outputTokens || 0,
    totalRequests: stats._count.id,
    quotaUsed: key?.quotaUsed || 0,
    quotaLimit: key?.quotaLimit,
    hasUnlimitedQuota: key?.hasUnlimitedQuota || false,
  }
}
