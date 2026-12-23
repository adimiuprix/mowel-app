/**
 * Token Package Operations
 * Functions untuk manage token packages
 */

import { prisma } from '@/lib/prisma'

/**
 * Get all active token packages
 */
export async function getActiveTokenPackages() {
  return await prisma.tokenPackage.findMany({
    where: {
      isActive: true,
    },
    orderBy: {
      sortOrder: 'asc',
    },
  })
}

/**
 * Get token package by slug
 */
export async function getTokenPackageBySlug(slug: string) {
  return await prisma.tokenPackage.findUnique({
    where: { slug },
  })
}

/**
 * Get token package by ID
 */
export async function getTokenPackageById(id: number) {
  return await prisma.tokenPackage.findUnique({
    where: { id },
  })
}

/**
 * Purchase token package for user
 */
export async function purchaseTokenPackage(
  userId: string,
  packageId: number,
  paymentMethod: string,
  options?: {
    paymentNetwork?: string
    paymentId?: string
    usdtAmount?: number
  }
) {
  const pkg = await getTokenPackageById(packageId)
  
  if (!pkg) {
    throw new Error('Package not found')
  }
  
  // Calculate expiry date
  const purchasedAt = new Date()
  const expiresAt = new Date(purchasedAt)
  expiresAt.setDate(expiresAt.getDate() + pkg.validityDays)
  
  return await prisma.userTokenPackage.create({
    data: {
      userId,
      packageId,
      priceIdrPaid: pkg.priceIdr,
      tokenCount: pkg.tokenCount,
      tokensRemaining: pkg.tokenCount,
      validityDays: pkg.validityDays,
      purchasedAt,
      expiresAt,
      status: 'active',
      lockStatus: 'Active',
      paymentMethod,
      paymentNetwork: options?.paymentNetwork,
      paymentId: options?.paymentId,
      paymentStatus: 'pending',
      usdtAmount: options?.usdtAmount,
    },
  })
}

/**
 * Confirm payment for user token package
 */
export async function confirmTokenPackagePayment(userPackageId: number) {
  return await prisma.userTokenPackage.update({
    where: { id: userPackageId },
    data: {
      paymentStatus: 'success',
      activatedAt: new Date(),
    },
  })
}

/**
 * Get user's token packages
 */
export async function getUserTokenPackages(userId: string, options?: {
  includeExpired?: boolean
}) {
  const { includeExpired = true } = options || {}
  
  return await prisma.userTokenPackage.findMany({
    where: {
      userId,
      ...(includeExpired ? {} : { status: 'active' }),
    },
    include: {
      package: true,
    },
    orderBy: {
      purchasedAt: 'desc',
    },
  })
}

/**
 * Get active token package for user (with remaining tokens)
 */
export async function getActiveTokenPackage(userId: string) {
  return await prisma.userTokenPackage.findFirst({
    where: {
      userId,
      status: 'active',
      tokensRemaining: {
        gt: 0,
      },
      expiresAt: {
        gt: new Date(),
      },
    },
    include: {
      package: true,
    },
    orderBy: {
      expiresAt: 'asc', // Prioritize expiring soonest
    },
  })
}

/**
 * Deduct tokens from user's active package
 */
export async function deductTokensFromPackage(userId: string, tokens: number) {
  const activePackage = await getActiveTokenPackage(userId)
  
  if (!activePackage || activePackage.tokensRemaining < tokens) {
    return null // Insufficient tokens
  }
  
  const newRemaining = activePackage.tokensRemaining - tokens
  const newUsed = activePackage.tokensUsed + tokens
  
  return await prisma.userTokenPackage.update({
    where: { id: activePackage.id },
    data: {
      tokensUsed: newUsed,
      tokensRemaining: newRemaining,
      status: newRemaining === 0 ? 'depleted' : 'active',
      activatedAt: activePackage.activatedAt || new Date(),
    },
  })
}

/**
 * Update expired packages (cron job)
 */
export async function updateExpiredPackages() {
  const now = new Date()
  
  return await prisma.userTokenPackage.updateMany({
    where: {
      status: 'active',
      expiresAt: {
        lte: now,
      },
    },
    data: {
      status: 'expired',
      lockStatus: 'Locked',
    },
  })
}

/**
 * Get user's total active tokens
 */
export async function getUserTotalActiveTokens(userId: string) {
  const result = await prisma.userTokenPackage.aggregate({
    where: {
      userId,
      status: 'active',
      expiresAt: {
        gt: new Date(),
      },
    },
    _sum: {
      tokensRemaining: true,
    },
  })
  
  return result._sum.tokensRemaining || 0
}
