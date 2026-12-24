/**
 * API Route: Get User's Token Packages
 * GET /api/token-packages/my-packages?userId=xxx
 */
import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get('userId')

    console.log('[API my-packages] Request for userId:', userId)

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

    console.log('[API my-packages] Found packages:', packages.length)
    
    // Log each package details
    packages.forEach((pkg, i) => {
      console.log(`[API my-packages] Package ${i + 1}:`, {
        id: pkg.id,
        status: pkg.status,
        lockStatus: pkg.lockStatus,
        tokensRemaining: pkg.tokensRemaining,
        expiresAt: pkg.expiresAt,
        isExpired: pkg.expiresAt ? new Date(pkg.expiresAt) <= new Date() : false,
      })
    })

    // Calculate total active tokens
    const now = new Date()
    const activePackages = packages.filter(p => {
      const isActive = p.status === 'active'
      const notExpired = p.expiresAt ? new Date(p.expiresAt) > now : false
      console.log(`[API my-packages] Package ${p.id}: isActive=${isActive}, notExpired=${notExpired}`)
      return isActive && notExpired
    })
    
    const totalActiveTokens = activePackages.reduce((sum, p) => sum + p.tokensRemaining, 0)
    
    console.log('[API my-packages] Active packages count:', activePackages.length)
    console.log('[API my-packages] Total active tokens:', totalActiveTokens)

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
