/**
 * API Route: Purchase Token Package
 * POST /api/token-packages/purchase
 */

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userId, packageId, paymentMethod, paymentNetwork, usdtAmount } = body

    // Validate required fields
    if (!userId || !packageId || !paymentMethod) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: userId, packageId, paymentMethod',
        },
        { status: 400 }
      )
    }

    // Get package details
    const pkg = await prisma.tokenPackage.findUnique({
      where: { id: parseInt(packageId) },
    })

    if (!pkg) {
      return NextResponse.json(
        {
          success: false,
          error: 'Package not found',
        },
        { status: 404 }
      )
    }

    if (!pkg.isActive) {
      return NextResponse.json(
        {
          success: false,
          error: 'Package is not active',
        },
        { status: 400 }
      )
    }

    // Calculate expiry date
    const purchasedAt = new Date()
    const expiresAt = new Date(purchasedAt)
    expiresAt.setDate(expiresAt.getDate() + pkg.validityDays)

    // Create user token package (pending payment)
    const userPackage = await prisma.userTokenPackage.create({
      data: {
        userId,
        packageId: pkg.id,
        priceIdrPaid: pkg.priceIdr,
        tokenCount: pkg.tokenCount,
        tokensRemaining: pkg.tokenCount,
        validityDays: pkg.validityDays,
        purchasedAt,
        expiresAt,
        status: 'active',
        lockStatus: 'Active',
        paymentMethod,
        paymentNetwork: paymentNetwork || null,
        paymentId: `PAY-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        paymentStatus: 'pending',
        usdtAmount: usdtAmount ? parseFloat(usdtAmount) : null,
      },
      include: {
        package: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: userPackage,
      message: 'Token package purchased successfully',
    })
  } catch (error) {
    console.error('[API] Error purchasing token package:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to purchase token package',
      },
      { status: 500 }
    )
  }
}
