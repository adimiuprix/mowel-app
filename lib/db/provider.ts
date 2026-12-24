/**
 * Provider Operations
 * Functions untuk manage AI model providers
 */

import { prisma } from '@/lib/prisma'

/**
 * Get all active and available providers with their active model counts
 */
export async function getAvailableProviders() {
  return await prisma.provider.findMany({
    where: {
      isActive: true,
      isAvailable: true,
    },
    include: {
      _count: {
        select: {
          models: {
            where: {
              isActive: true,
              isAvailable: true,
            },
          },
        },
      },
    },
    orderBy: { displayName: 'asc' },
  })
}

/**
 * Get provider by slug (including available models)
 */
export async function getProviderBySlug(slug: string) {
  return await prisma.provider.findUnique({
    where: { slug },
    include: {
      models: {
        where: {
          isActive: true,
          isAvailable: true,
        },
        orderBy: { displayName: 'asc' },
      },
    },
  })
}

/**
 * Get provider by ID
 */
export async function getProviderById(id: number) {
  return await prisma.provider.findUnique({
    where: { id },
    include: {
      models: {
        orderBy: { displayName: 'asc' },
      },
    },
  })
}

/**
 * Get all providers (admin)
 */
export async function getAllProviders() {
  return await prisma.provider.findMany({
    include: {
      _count: {
        select: { models: true },
      },
    },
    orderBy: { displayName: 'asc' },
  })
}
