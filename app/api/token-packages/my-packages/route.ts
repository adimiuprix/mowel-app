/**
 * API Route: Get User's Token Packages
 * GET /api/token-packages/my-packages?userId=xxx
 */

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing userId parameter',
        },
        { status: 400 }
      )
    }

    // Get user's token packages
    const packages = await prisma.userTokenPackage.findMany({
      where: {
        userId,
      },
      include: {
        package: true,
      },
      orderBy: {
        purchasedAt: 'desc',
      },
    })

    // Calculate total active tokens
    const totalActiveTokens = packages
      .filter(p => p.status === 'active' && new Date(p.expiresAt!) > new Date())
      .reduce((sum, p) => sum + p.tokensRemaining, 0)

    return NextResponse.json({
      success: true,
      data: {
        packages,
        totalActiveTokens,
      },
    })
  } catch (error) {
    console.error('[API] Error fetching user packages:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch user packages',
      },
      { status: 500 }
    )
  }
}
