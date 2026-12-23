/**
 * Get available models
 */

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const models = await prisma.model.findMany({
      where: {
        isActive: true,
        isAvailable: true,
      },
      select: {
        id: true,
        name: true,
        displayName: true,
        provider: true,
        category: true,
      },
      orderBy: [
        { provider: 'asc' },
        { name: 'asc' },
      ],
    })

    return NextResponse.json({
      success: true,
      data: models,
    })
  } catch (error) {
    console.error('[API] Error fetching models:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch models',
      },
      { status: 500 }
    )
  }
}
