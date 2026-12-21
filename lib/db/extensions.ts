/**
 * Prisma Client Extensions
 * Prisma 7.10+ Feature: Extend Prisma Client dengan custom methods
 */

import { Prisma } from '@prisma/client'

/**
 * Example: Soft Delete Extension
 * Menambahkan method softDelete() ke semua models
 */
export const softDeleteExtension = Prisma.defineExtension({
  name: 'softDelete',
  model: {
    $allModels: {
      async softDelete<T>(
        this: T,
        where: Prisma.Args<T, 'delete'>['where']
      ): Promise<Prisma.Result<T, {}, 'update'>> {
        const context = Prisma.getExtensionContext(this)

        return (context as any).update({
          where,
          data: {
            deletedAt: new Date(),
          },
        })
      },

      async restore<T>(
        this: T,
        where: Prisma.Args<T, 'update'>['where']
      ): Promise<Prisma.Result<T, {}, 'update'>> {
        const context = Prisma.getExtensionContext(this)

        return (context as any).update({
          where,
          data: {
            deletedAt: null,
          },
        })
      },
    },
  },
})

/**
 * Example: Computed Fields Extension
 * Menambahkan computed fields ke models
 */
export const computedFieldsExtension = Prisma.defineExtension({
  name: 'computedFields',
  result: {
    user: {
      fullName: {
        needs: { name: true, email: true },
        compute(user) {
          return user.name || user.email.split('@')[0]
        },
      },
    },
  },
})

/**
 * Example: Audit Log Extension
 * Auto-log semua create, update, delete operations
 */
export const auditLogExtension = Prisma.defineExtension({
  name: 'auditLog',
  query: {
    $allModels: {
      async create({ model, operation, args, query }) {
        console.log(`📝 Audit: ${model}.${operation}`, {
          data: args.data,
          timestamp: new Date().toISOString(),
        })
        return query(args)
      },

      async update({ model, operation, args, query }) {
        console.log(`📝 Audit: ${model}.${operation}`, {
          where: args.where,
          data: args.data,
          timestamp: new Date().toISOString(),
        })
        return query(args)
      },

      async delete({ model, operation, args, query }) {
        console.log(`📝 Audit: ${model}.${operation}`, {
          where: args.where,
          timestamp: new Date().toISOString(),
        })
        return query(args)
      },
    },
  },
})

/**
 * Example: Performance Monitor Extension
 */
export const performanceExtension = Prisma.defineExtension({
  name: 'performance',
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        const start = performance.now()
        const result = await query(args)
        const end = performance.now()
        const duration = end - start

        if (duration > 1000) {
          console.warn(
            `⚠️  Slow query: ${model}.${operation} took ${duration.toFixed(2)}ms`
          )
        }

        return result
      },
    },
  },
})

/**
 * Usage Example:
 * 
 * import { PrismaClient } from '@prisma/client'
 * import { softDeleteExtension, computedFieldsExtension } from './extensions'
 * 
 * const prisma = new PrismaClient()
 *   .$extends(softDeleteExtension)
 *   .$extends(computedFieldsExtension)
 * 
 * // Now you can use:
 * await prisma.user.softDelete({ where: { id: '123' } })
 * const user = await prisma.user.findUnique({ where: { id: '123' } })
 * console.log(user.fullName) // Computed field
 */
