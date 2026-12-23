/**
 * Debug endpoint to check database state
 */

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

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
    // Get all packages for user
    const packages = await prisma.userTokenPackage.findMany({
      where: { userId },
      include: { package: true },
      orderBy: { purchasedAt: 'desc' },
    })

    const now = new Date()
    
    // Detailed debug info
    const debug = {
      currentTime: now.toISOString(),
      currentTimeMs: now.getTime(),
      userId,
      totalPackages: packages.length,
      packages: packages.map(p => ({
        id: p.id,
        packageName: p.package.name,
        status: p.status,
        lockStatus: p.lockStatus,
        paymentStatus: p.paymentStatus,
        tokensRemaining: p.tokensRemaining,
        tokensUsed: p.tokensUsed,
        purchasedAt: p.purchasedAt.toISOString(),
        expiresAt: p.expiresAt.toISOString(),
        expiresAtMs: p.expiresAt.getTime(),
        isExpired: p.expiresAt <= now,
        timeUntilExpiry: p.expiresAt.getTime() - now.getTime(),
        isActive: p.status === 'active',
        shouldCount: p.status === 'active' && p.expiresAt > now,
      })),
    }
    
    // Calculate totals
    const activePackages = packages.filter(p => 
      p.status === 'active' && p.expiresAt > now
    )
    
    const totalActiveTokens = activePackages.reduce(
      (sum, p) => sum + p.tokensRemaining, 
      0
    )
    
    return NextResponse.json({
      success: true,
      debug,
      summary: {
        totalPackages: packages.length,
        activePackages: activePackages.length,
        totalActiveTokens,
      },
    })
  } catch (error) {
    console.error('[Debug] Error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Debug failed',
      },
      { status: 500 }
    )
  }
}
