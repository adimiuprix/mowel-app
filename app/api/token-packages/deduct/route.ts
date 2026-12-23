/**
 * Deduct tokens from user's active packages
 * This simulates API usage that consumes tokens
 */

import { NextRequest, NextResponse } from 'next/server'
import { deductTokensMultiPackage } from '@/lib/db/token-package'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, tokens } = body

    if (!userId || !tokens) {
      return NextResponse.json(
        { success: false, error: 'userId and tokens required' },
        { status: 400 }
      )
    }

    if (tokens <= 0) {
      return NextResponse.json(
        { success: false, error: 'tokens must be positive' },
        { status: 400 }
      )
    }

    console.log(`[Deduct] User ${userId} requesting ${tokens} tokens`)

    const result = await deductTokensMultiPackage(userId, tokens)

    if (!result.success) {
      console.log('[Deduct] Insufficient balance')
      return NextResponse.json(
        {
          success: false,
          error: 'Insufficient token balance',
          remainingToDeduct: result.remainingToDeduct,
        },
        { status: 400 }
      )
    }

    console.log('[Deduct] Success:', result.deductedPackages)

    return NextResponse.json({
      success: true,
      data: {
        tokensDeducted: tokens,
        packagesAffected: result.deductedPackages,
      },
    })
  } catch (error) {
    console.error('[API] Error deducting tokens:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to deduct tokens',
      },
      { status: 500 }
    )
  }
}
