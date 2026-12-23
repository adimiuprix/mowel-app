/**
 * API Route: Confirm Token Package Payment
 * POST /api/token-packages/confirm-payment
 * This would typically be called by a webhook from payment provider
 */

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userPackageId, paymentId } = body

    if (!userPackageId && !paymentId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required field: userPackageId or paymentId',
        },
        { status: 400 }
      )
    }

    // Find package by ID or paymentId
    const whereClause = userPackageId 
      ? { id: parseInt(userPackageId) }
      : { paymentId }

    const userPackage = await prisma.userTokenPackage.findFirst({
      where: whereClause,
    })

    if (!userPackage) {
      return NextResponse.json(
        {
          success: false,
          error: 'Package not found',
        },
        { status: 404 }
      )
    }

    if (userPackage.paymentStatus === 'success') {
      return NextResponse.json(
        {
          success: true,
          message: 'Payment already confirmed',
          data: userPackage,
        }
      )
    }

    // Update payment status to success
    const updatedPackage = await prisma.userTokenPackage.update({
      where: { id: userPackage.id },
      data: {
        paymentStatus: 'success',
        activatedAt: new Date(),
      },
      include: {
        package: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: updatedPackage,
      message: 'Payment confirmed successfully',
    })
  } catch (error) {
    console.error('[API] Error confirming payment:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to confirm payment',
      },
      { status: 500 }
    )
  }
}
