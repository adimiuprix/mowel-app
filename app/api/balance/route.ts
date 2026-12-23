/**
 * Get user's Balance
 * Returns both Balance (IDR) and total active tokens
 */

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserTotalActiveTokens } from '@/lib/db/token-package'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get('userId')

  if (!userId) {
    return NextResponse.json(
      { success: false, error: 'userId required' },
      { status: 400 }
    )
  }

  try {
    // Get Balance from database
    let balance = await prisma.balance.findUnique({
      where: { userId },
    })

    // Create Balance if not exists
    if (!balance) {
      balance = await prisma.balance.create({
        data: {
          userId,
          amountIdr: 0,
        },
      })
    }

    // Get total active tokens
    const totalActiveTokens = await getUserTotalActiveTokens(userId)

    return NextResponse.json({
      success: true,
      data: {
        balance: {
          amountIdr: balance.amountIdr,
          createdAt: balance.createdAt,
          updatedAt: balance.updatedAt,
        },
        totalActiveTokens,
      },
    })
  } catch (error) {
    console.error('[API] Error fetching balance:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch balance',
      },
      { status: 500 }
    )
  }
}
