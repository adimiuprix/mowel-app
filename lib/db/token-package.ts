import { prisma } from '../prisma'

/**
 * Get user's total active tokens
 * Sum all tokensRemaining from active packages (regardless of expiry)
 */
export async function getUserTotalActiveTokens(userId: string) {
  const result = await prisma.userTokenPackage.aggregate({
    where: {
      userId,
      status: 'active',
    },
    _sum: {
      tokensRemaining: true,
    },
  })
  
  return result._sum.tokensRemaining || 0
}

/**
 * Deduct tokens from user packages (FIFO - First In First Out)
 * Deducts from oldest package first
 */
export async function deductTokensMultiPackage(
  userId: string,
  tokensToDeduct: number
) {
  // Get active packages ordered by purchase date (FIFO)
  const packages = await prisma.userTokenPackage.findMany({
    where: {
      userId,
      status: 'active',
      tokensRemaining: { gt: 0 },
    },
    orderBy: {
      purchasedAt: 'asc', // FIFO - oldest first
    },
  })

  if (packages.length === 0) {
    throw new Error('No active token packages available')
  }

  let remaining = tokensToDeduct
  const updates: Array<{ id: number; deducted: number; newRemaining: number }> = []

  // Calculate deductions
  for (const pkg of packages) {
    if (remaining <= 0) break

    const canDeduct = Math.min(pkg.tokensRemaining, remaining)
    const newRemaining = pkg.tokensRemaining - canDeduct
    
    updates.push({
      id: pkg.id,
      deducted: canDeduct,
      newRemaining,
    })

    remaining -= canDeduct
  }

  if (remaining > 0) {
    throw new Error(
      `Insufficient tokens. Need ${tokensToDeduct}, have ${tokensToDeduct - remaining}`
    )
  }

  // Execute all updates in a transaction
  await prisma.$transaction(
    updates.map((update) =>
      prisma.userTokenPackage.update({
        where: { id: update.id },
        data: {
          tokensUsed: { increment: update.deducted },
          tokensRemaining: { decrement: update.deducted },
          status: update.newRemaining <= 0 ? 'depleted' : 'active',
        },
      })
    )
  )

  return {
    success: true,
    tokensDeducted: tokensToDeduct,
    packagesAffected: updates.length,
  }
}
