/**
 * Prisma Middleware untuk Logging dan Monitoring
 * Registrasi di lib/prisma.ts jika diperlukan
 */

import { Prisma } from '@prisma/client'

/**
 * Logging Middleware
 * Log semua query yang lambat (> 1000ms)
 */
export const loggingMiddleware: Prisma.Middleware = async (params, next) => {
  const before = Date.now()

  const result = await next(params)

  const after = Date.now()
  const duration = after - before

  // Log slow queries
  if (duration > 1000) {
    console.warn(`⚠️  Slow query detected (${duration}ms):`, {
      model: params.model,
      action: params.action,
      duration: `${duration}ms`,
    })
  }

  // Log all queries in development
  if (process.env.NODE_ENV === 'development' && duration > 100) {
    console.log(`🔍 Query:`, {
      model: params.model,
      action: params.action,
      duration: `${duration}ms`,
    })
  }

  return result
}

/**
 * Soft Delete Middleware
 * Implementasi soft delete pattern
 */
export const softDeleteMiddleware: Prisma.Middleware = async (params, next) => {
  // Contoh: Jika model memiliki field 'deletedAt'
  // Convert delete to update
  if (params.action === 'delete') {
    params.action = 'update'
    params.args['data'] = { deletedAt: new Date() }
  }

  if (params.action === 'deleteMany') {
    params.action = 'updateMany'
    if (params.args.data !== undefined) {
      params.args.data['deletedAt'] = new Date()
    } else {
      params.args['data'] = { deletedAt: new Date() }
    }
  }

  // Filter out soft-deleted records
  if (params.action === 'findUnique' || params.action === 'findFirst') {
    params.action = 'findFirst'
    params.args.where = {
      ...params.args.where,
      deletedAt: null,
    }
  }

  if (params.action === 'findMany') {
    if (params.args.where) {
      if (params.args.where.deletedAt === undefined) {
        params.args.where['deletedAt'] = null
      }
    } else {
      params.args['where'] = { deletedAt: null }
    }
  }

  return next(params)
}

/**
 * Timestamp Middleware
 * Auto-update timestamps
 */
export const timestampMiddleware: Prisma.Middleware = async (params, next) => {
  const now = new Date()

  if (params.action === 'create') {
    if (params.args.data) {
      params.args.data = {
        ...params.args.data,
        createdAt: now,
        updatedAt: now,
      }
    }
  }

  if (params.action === 'update' || params.action === 'updateMany') {
    if (params.args.data) {
      params.args.data = {
        ...params.args.data,
        updatedAt: now,
      }
    }
  }

  return next(params)
}

/**
 * Error Handling Middleware
 */
export const errorHandlingMiddleware: Prisma.Middleware = async (
  params,
  next
) => {
  try {
    return await next(params)
  } catch (error) {
    console.error('❌ Prisma Error:', {
      model: params.model,
      action: params.action,
      error: error instanceof Error ? error.message : 'Unknown error',
    })
    throw error
  }
}
