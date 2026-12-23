/**
 * Balance Operations
 * Functions untuk manage user balance
 */

import { prisma } from '@/lib/prisma'

/**
 * Get user balance
 */
export async function getUserBalance(userId: string) {
  const balance = await prisma.balance.findUnique({
    where: { userId },
  })
  return balance
}

/**
 * Create initial balance for new user
 */
export async function createUserBalance(userId: string) {
  return await prisma.balance.create({
    data: {
      userId,
      amountIdr: 0,
    },
  })
}

/**
 * Get or create balance (safe)
 */
export async function getOrCreateBalance(userId: string) {
  let balance = await getUserBalance(userId)
  if (!balance) {
    balance = await createUserBalance(userId)
  }
  return balance
}

/**
 * Add balance (top-up)
 */
export async function addBalance(userId: string, amountIdr: number) {
  const balance = await getOrCreateBalance(userId)
  
  return await prisma.balance.update({
    where: { userId },
    data: {
      amountIdr: balance.amountIdr + amountIdr,
    },
  })
}

/**
 * Deduct balance (usage)
 * Returns null if insufficient balance
 */
export async function deductBalance(userId: string, amountIdr: number) {
  const balance = await getOrCreateBalance(userId)
  
  if (balance.amountIdr < amountIdr) {
    return null // Insufficient balance
  }
  
  return await prisma.balance.update({
    where: { userId },
    data: {
      amountIdr: balance.amountIdr - amountIdr,
    },
  })
}

/**
 * Check if user has sufficient balance
 */
export async function hasSufficientBalance(userId: string, requiredAmountIdr: number) {
  const balance = await getOrCreateBalance(userId)
  return balance.amountIdr >= requiredAmountIdr
}
