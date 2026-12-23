/**
 * API Route: Token Packages
 * GET /api/token-packages - Get all active token packages
 */

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    console.log('[API] Fetching token packages...');
    console.log('[API] Prisma client:', typeof prisma);
    
    const packages = await prisma.tokenPackage.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        sortOrder: 'asc',
      },
    })

    console.log('[API] Found packages:', packages.length);

    return NextResponse.json({
      success: true,
      data: packages,
    })
  } catch (error) {
    console.error('[API] Error fetching token packages:', error)
    console.error('[API] Error stack:', error instanceof Error ? error.stack : 'No stack')
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch token packages',
      },
      { status: 500 }
    )
  }
}
