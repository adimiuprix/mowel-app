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
  const userPackage = await prisma.userTokenPackage.update({
    where: { id: userPackageId },
    data: {
      paymentStatus: 'success',
      activatedAt: new Date(),
    },
  })
  
  // Sync user balance after confirmation
  await syncUserBalance(userPackage.userId)
  
  return userPackage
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
 * Prioritizes packages that expire soonest (FIFO)
 * Returns updated package or null if insufficient balance
 */
export async function deductTokensFromPackage(userId: string, tokens: number) {
  const activePackage = await getActiveTokenPackage(userId)
  
  if (!activePackage || activePackage.tokensRemaining < tokens) {
    return null // Insufficient tokens
  }
  
  const newRemaining = activePackage.tokensRemaining - tokens
  const newUsed = activePackage.tokensUsed + tokens
  
  const updatedPackage = await prisma.userTokenPackage.update({
    where: { id: activePackage.id },
    data: {
      tokensUsed: newUsed,
      tokensRemaining: newRemaining,
      status: newRemaining === 0 ? 'depleted' : 'active',
      activatedAt: activePackage.activatedAt || new Date(),
    },
  })
  
  // Sync Balance after deduction
  await syncUserBalance(userId)
  
  return updatedPackage
}

/**
 * Deduct tokens with multi-package support
 * When one package is insufficient, deduct from multiple packages
 */
export async function deductTokensMultiPackage(userId: string, tokens: number) {
  let remainingToDeduct = tokens
  const deductedPackages: any[] = []
  
  while (remainingToDeduct > 0) {
    const activePackage = await getActiveTokenPackage(userId)
    
    if (!activePackage) {
      // Insufficient total balance - rollback not supported, 
      // in production use transaction
      return {
        success: false,
        deductedPackages,
        remainingToDeduct,
      }
    }
    
    const toDeduct = Math.min(remainingToDeduct, activePackage.tokensRemaining)
    const newRemaining = activePackage.tokensRemaining - toDeduct
    const newUsed = activePackage.tokensUsed + toDeduct
    
    const updatedPackage = await prisma.userTokenPackage.update({
      where: { id: activePackage.id },
      data: {
        tokensUsed: newUsed,
        tokensRemaining: newRemaining,
        status: newRemaining === 0 ? 'depleted' : 'active',
        activatedAt: activePackage.activatedAt || new Date(),
      },
    })
    
    deductedPackages.push({
      packageId: updatedPackage.id,
      tokensDeducted: toDeduct,
      tokensRemaining: newRemaining,
    })
    
    remainingToDeduct -= toDeduct
  }
  
  // Sync Balance after all deductions
  await syncUserBalance(userId)
  
  return {
    success: true,
    deductedPackages,
    remainingToDeduct: 0,
  }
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

/**
 * Sync Balance with active token packages
 * Converts tokens to IDR and updates Balance table
 */
export async function syncUserBalance(userId: string) {
  const totalTokens = await getUserTotalActiveTokens(userId)
  
  // Convert tokens to IDR (1 token = 1/50 Rupiah, or 50 tokens = Rp 1)
  const TOKENS_PER_IDR = 50
  const amountIdr = Math.floor(totalTokens / TOKENS_PER_IDR)
  
  // Upsert Balance (create if not exists, update if exists)
  const balance = await prisma.balance.upsert({
    where: { userId },
    update: {
      amountIdr,
      updatedAt: new Date(),
    },
    create: {
      userId,
      amountIdr,
    },
  })
  
  return balance
}
