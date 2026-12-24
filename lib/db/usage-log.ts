/**
 * Usage Log Operations
 * Functions untuk tracking API usage dan billing
 */

import { prisma } from '@/lib/prisma'

interface CreateUsageLogParams {
  userId: string
  apiKeyId: string
  modelId: string
  endpoint: string
  method: string
  inputTokens: number
  outputTokens: number
  inputCostIdr: number
  outputCostIdr: number
  statusCode: number
  responseTime?: number
  ipAddress?: string
  userAgent?: string
  error?: string
  metadata?: any
}

/**
 * Create usage log
 */
export async function createUsageLog(params: CreateUsageLogParams) {
  const {
    userId,
    apiKeyId,
    modelId,
    endpoint,
    method,
    inputTokens,
    outputTokens,
    inputCostIdr,
    outputCostIdr,
    statusCode,
    responseTime,
    ipAddress,
    userAgent,
    error,
    metadata,
  } = params
  
  const totalTokens = inputTokens + outputTokens
  const totalCostIdr = inputCostIdr + outputCostIdr
  
  return await prisma.usageLog.create({
    data: {
      userId,
      apiKeyId,
      modelId,
      endpoint,
      method,
      inputTokens,
      outputTokens,
      totalTokens,
      inputCostIdr,
      outputCostIdr,
      totalCostIdr,
      statusCode,
      responseTime,
      ipAddress,
      userAgent,
      error,
      metadata,
    },
  })
}

/**
 * Get user usage logs
 */
export async function getUserUsageLogs(
  userId: string,
  options?: {
    limit?: number
    offset?: number
    modelId?: string
    apiKeyId?: string
    statusCode?: number
  }
) {
  const { limit = 50, offset = 0, modelId, apiKeyId, statusCode } = options || {}
  
  return await prisma.usageLog.findMany({
    where: {
      userId,
      ...(modelId && { modelId }),
      ...(apiKeyId && { apiKeyId }),
      ...(statusCode && { statusCode }),
    },
    include: {
      model: true,
      apiKey: {
        select: {
          name: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip: offset,
  })
}

/**
 * Get usage stats for user
 */
export async function getUserUsageStats(userId: string, options?: {
  startDate?: Date
  endDate?: Date
}) {
  const { startDate, endDate } = options || {}
  
  const where = {
    userId,
    statusCode: 200, // Only count successful requests
    ...(startDate && endDate && {
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
    }),
  }
  
  const [stats, modelBreakdown] = await Promise.all([
    prisma.usageLog.aggregate({
      where,
      _sum: {
        inputTokens: true,
        outputTokens: true,
        totalTokens: true,
        totalCostIdr: true,
      },
      _count: true,
    }),
    prisma.usageLog.groupBy({
      by: ['modelId'],
      where,
      _sum: {
        totalTokens: true,
        totalCostIdr: true,
      },
      _count: true,
    }),
  ])
  
  return {
    totalRequests: stats._count,
    totalInputTokens: stats._sum.inputTokens || 0,
    totalOutputTokens: stats._sum.outputTokens || 0,
    totalTokens: stats._sum.totalTokens || 0,
    totalCostIdr: stats._sum.totalCostIdr || 0,
    modelBreakdown,
  }
}

/**
 * Get daily usage for chart
 */
export async function getDailyUsage(userId: string, days: number = 30) {
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)
  
  const logs = await prisma.usageLog.findMany({
    where: {
      userId,
      statusCode: 200,
      createdAt: {
        gte: startDate,
      },
    },
    select: {
      createdAt: true,
      totalTokens: true,
      totalCostIdr: true,
    },
    orderBy: { createdAt: 'asc' },
  })
  
  // Group by date
  const dailyData = new Map<string, { tokens: number; costIdr: number; count: number }>()
  
  logs.forEach(log => {
    const dateKey = log.createdAt.toISOString().split('T')[0] // YYYY-MM-DD
    const existing = dailyData.get(dateKey) || { tokens: 0, costIdr: 0, count: 0 }
    
    dailyData.set(dateKey, {
      tokens: existing.tokens + log.totalTokens,
      costIdr: existing.costIdr + log.totalCostIdr,
      count: existing.count + 1,
    })
  })
  
  return Array.from(dailyData.entries()).map(([date, data]) => ({
    date,
    ...data,
  }))
}

/**
 * Get model usage breakdown
 */
export async function getModelUsageBreakdown(userId: string, options?: {
  startDate?: Date
  endDate?: Date
}) {
  const { startDate, endDate } = options || {}
  
  const breakdown = await prisma.usageLog.groupBy({
    by: ['modelId'],
    where: {
      userId,
      statusCode: 200,
      ...(startDate && endDate && {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      }),
    },
    _sum: {
      totalTokens: true,
      totalCostIdr: true,
    },
    _count: true,
  })
  
  // Enrich with model details
  const modelIds = breakdown.map(b => b.modelId)
  const models = await prisma.model.findMany({
    where: { id: { in: modelIds } },
    include: {
      provider: {
        select: { name: true },
      },
    },
  })
  
  return breakdown.map(b => {
    const model = models.find(m => m.id === b.modelId)
    return {
      modelId: b.modelId,
      modelName: model?.displayName || 'Unknown',
      modelProvider: model?.provider?.name || 'Unknown',
      requestCount: b._count,
      totalTokens: b._sum.totalTokens || 0,
      totalCostIdr: b._sum.totalCostIdr || 0,
    }
  })
}

/**
 * Get recent errors
 */
export async function getRecentErrors(userId: string, limit: number = 10) {
  return await prisma.usageLog.findMany({
    where: {
      userId,
      statusCode: { not: 200 },
    },
    include: {
      model: true,
      apiKey: {
        select: {
          name: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })
}
