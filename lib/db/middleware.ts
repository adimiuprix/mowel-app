/**
 * Prisma Client Extensions untuk Logging dan Monitoring (Prisma v7)
 * Middleware sudah deprecated, gunakan Client Extensions
 */

/**
 * Logging Extension
 * Log semua query yang lambat (> 1000ms)
 */
export const loggingExtension = {
  name: 'logging',
  query: {
    async $allOperations({ operation, model, args, query }: any) {
      const before = Date.now()
      const result = await query(args)
      const after = Date.now()
      const duration = after - before

      // Log slow queries
      if (duration > 1000) {
        console.warn(`⚠️  Slow query detected (${duration}ms):`, {
          model,
          operation,
          duration: `${duration}ms`,
        })
      }

      // Log all queries in development
      if (process.env.NODE_ENV === 'development' && duration > 100) {
        console.log(`🔍 Query:`, {
          model,
          operation,
          duration: `${duration}ms`,
        })
      }

      return result
    },
  },
}

/**
 * Error Handling Extension
 */
export const errorHandlingExtension = {
  name: 'errorHandling',
  query: {
    async $allOperations({ operation, model, args, query }: any) {
      try {
        return await query(args)
      } catch (error) {
        console.error('❌ Prisma Error:', {
          model,
          operation,
          error: error instanceof Error ? error.message : 'Unknown error',
        })
        throw error
      }
    },
  },
}

/**
 * Soft Delete Extension
 * Untuk menggunakan ini, tambahkan field 'deletedAt' di model Prisma Anda
 */
export function createSoftDeleteExtension() {
  return {
    name: 'softDelete',
    query: {
      $allModels: {
        async delete({ model, args, query }: any) {
          return query({
            ...args,
            data: { deletedAt: new Date() },
          })
        },
        async deleteMany({ model, args, query }: any) {
          return query({
            ...args,
            data: { deletedAt: new Date() },
          })
        },
        async findMany({ model, args, query }: any) {
          return query({
            ...args,
            where: {
              ...args?.where,
              deletedAt: null,
            },
          })
        },
        async findFirst({ model, args, query }: any) {
          return query({
            ...args,
            where: {
              ...args?.where,
              deletedAt: null,
            },
          })
        },
      },
    },
  }
}
