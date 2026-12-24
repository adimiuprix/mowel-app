import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const userId = "1" // temp user as string

    // Fetch packages
    const packages = await prisma.userTokenPackage.findMany({
      where: { userId },
      include: {
        package: true,
      },
      orderBy: { purchasedAt: 'desc' },
    })

    const now = new Date()

    // Calculate totals first
    const activePackages = packages.filter(p => 
      p.status === 'active' && p.expiresAt && p.expiresAt > now
    )

    const totalActiveTokens = activePackages.reduce(
      (sum, p) => sum + p.tokensRemaining, 
      0
    )

    const totalValue = activePackages.reduce(
      (sum, p) => sum + p.package.priceIdr, 
      0
    )

    return NextResponse.json({
      userId,
      count: packages.length,
      activeCount: activePackages.length,
      totalActiveTokens,
      totalValue,
      packages: packages.map(p => ({
        id: p.id,
        packageId: p.packageId,
        packageName: p.package.name,
        tokensTotal: p.package.tokenCount,
        status: p.status,
        paymentStatus: p.paymentStatus,
        tokensRemaining: p.tokensRemaining,
        tokensUsed: p.tokensUsed,
        purchasedAt: p.purchasedAt.toISOString(),
        expiresAt: p.expiresAt?.toISOString() ?? null,
        expiresAtMs: p.expiresAt?.getTime() ?? null,
        isExpired: p.expiresAt ? p.expiresAt <= now : false,
        timeUntilExpiry: p.expiresAt ? p.expiresAt.getTime() - now.getTime() : null,
        isActive: p.status === 'active',
        shouldCount: p.status === 'active' && p.expiresAt ? p.expiresAt > now : false,
      })),
    })
  } catch (error) {
    console.error('Debug error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch packages' },
      { status: 500 }
    )
  }
}
