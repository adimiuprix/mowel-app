/**
 * Transaction Operations
 * Functions untuk manage transactions (top-up, deduction, refund)
 */

import { prisma } from '@/lib/prisma'
import { getOrCreateBalance } from './balance'

export type TransactionType = 'topup' | 'deduction' | 'refund'
export type PaymentStatus = 'pending' | 'success' | 'failed' | 'expired'

interface CreateTransactionParams {
  userId: string
  type: TransactionType
  amountIdr: number
  description?: string
  paymentMethod?: string
  paymentProvider?: string
  paymentId?: string
  paymentStatus?: PaymentStatus
  metadata?: any
}

/**
 * Create transaction with balance snapshot
 */
export async function createTransaction(params: CreateTransactionParams) {
  const {
    userId,
    type,
    amountIdr,
    description,
    paymentMethod,
    paymentProvider,
    paymentId,
    paymentStatus = 'success',
    metadata,
  } = params
  
  const balance = await getOrCreateBalance(userId)
  const balanceBefore = balance.amountIdr
  const balanceAfter = balanceBefore + amountIdr
  
  return await prisma.transaction.create({
    data: {
      userId,
      type,
      amountIdr,
      balanceBefore,
      balanceAfter,
      description,
      paymentMethod,
      paymentProvider,
      paymentId,
      paymentStatus,
      metadata,
    },
  })
}

/**
 * Create top-up transaction (pending)
 */
export async function createTopUpTransaction(
  userId: string,
  amountIdr: number,
  paymentMethod: string,
  paymentProvider: string,
  paymentId: string,
  metadata?: any
) {
  const balance = await getOrCreateBalance(userId)
  
  return await prisma.transaction.create({
    data: {
      userId,
      type: 'topup',
      amountIdr,
      balanceBefore: balance.amountIdr,
      balanceAfter: balance.amountIdr, // Belum berubah, masih pending
      description: `Top-up via ${paymentMethod.toUpperCase()}`,
      paymentMethod,
      paymentProvider,
      paymentId,
      paymentStatus: 'pending',
      metadata,
    },
  })
}

/**
 * Create deduction transaction (usage)
 */
export async function createDeductionTransaction(
  userId: string,
  amountIdr: number,
  description: string,
  metadata?: any
) {
  return await createTransaction({
    userId,
    type: 'deduction',
    amountIdr: -Math.abs(amountIdr), // Ensure negative
    description,
    paymentStatus: 'success',
    metadata,
  })
}

/**
 * Update transaction status (from webhook)
 */
export async function updateTransactionStatus(
  transactionId: string,
  status: PaymentStatus,
  metadata?: any
) {
  return await prisma.transaction.update({
    where: { id: transactionId },
    data: {
      paymentStatus: status,
      metadata: metadata || undefined,
      updatedAt: new Date(),
    },
  })
}

/**
 * Complete top-up transaction (from webhook)
 * Updates transaction status and balance
 */
export async function completeTopUpTransaction(transactionId: string) {
  const transaction = await prisma.transaction.findUnique({
    where: { id: transactionId },
  })
  
  if (!transaction || transaction.type !== 'topup' || transaction.paymentStatus !== 'pending') {
    throw new Error('Invalid transaction for completion')
  }
  
  const balance = await getOrCreateBalance(transaction.userId)
  const newBalance = balance.amountIdr + transaction.amountIdr
  
  // Update transaction and balance in single transaction
  return await prisma.$transaction([
    prisma.transaction.update({
      where: { id: transactionId },
      data: {
        paymentStatus: 'success',
        balanceAfter: newBalance,
      },
    }),
    prisma.balance.update({
      where: { userId: transaction.userId },
      data: { amountIdr: newBalance },
    }),
  ])
}

/**
 * Get user transactions
 */
export async function getUserTransactions(
  userId: string,
  options?: {
    limit?: number
    offset?: number
    type?: TransactionType
    status?: PaymentStatus
  }
) {
  const { limit = 50, offset = 0, type, status } = options || {}
  
  return await prisma.transaction.findMany({
    where: {
      userId,
      ...(type && { type }),
      ...(status && { paymentStatus: status }),
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip: offset,
  })
}

/**
 * Get transaction by payment ID (for webhook lookup)
 */
export async function getTransactionByPaymentId(paymentId: string) {
  return await prisma.transaction.findFirst({
    where: { paymentId },
  })
}

/**
 * Get transaction stats for user
 */
export async function getTransactionStats(userId: string) {
  const [totalTopUp, totalDeduction, transactionCount] = await Promise.all([
    prisma.transaction.aggregate({
      where: {
        userId,
        type: 'topup',
        paymentStatus: 'success',
      },
      _sum: { amountIdr: true },
    }),
    prisma.transaction.aggregate({
      where: {
        userId,
        type: 'deduction',
        paymentStatus: 'success',
      },
      _sum: { amountIdr: true },
    }),
    prisma.transaction.count({
      where: { userId },
    }),
  ])
  
  return {
    totalTopUpIdr: totalTopUp._sum.amountIdr || 0,
    totalDeductionIdr: Math.abs(totalDeduction._sum.amountIdr || 0),
    transactionCount,
  }
}
