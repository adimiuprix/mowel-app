/**
 * API Keys Management
 * GET: List all user's API keys
 * POST: Create new API key
 */

import { NextRequest, NextResponse } from 'next/server'
import { createApiKey, createApiKeysBulk, getUserApiKeys, getApiKeyUsageStats } from '@/lib/db/api-key'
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
    const keys = await getUserApiKeys(userId)
    
    // Get usage stats for each key
    const keysWithStats = await Promise.all(
      keys.map(async (key) => {
        const stats = await getApiKeyUsageStats(key.id)
        
        // Get package info if assigned
        let packageInfo = null
        if (key.packageId) {
          const pkg = await prisma.userTokenPackage.findUnique({
            where: { id: key.packageId },
            include: { package: true },
          })
          if (pkg) {
            packageInfo = {
              id: pkg.id,
              name: pkg.package.name,
              tokensRemaining: pkg.tokensRemaining,
              tokenCount: pkg.tokenCount,
              expiresAt: pkg.expiresAt,
            }
          }
        }
        
        // Format last used
        let lastUsed = 'Belum dipakai'
        if (key.lastUsedAt) {
          const now = new Date()
          const diff = now.getTime() - key.lastUsedAt.getTime()
          const minutes = Math.floor(diff / 60000)
          const hours = Math.floor(minutes / 60)
          const days = Math.floor(hours / 24)
          
          if (days > 0) {
            lastUsed = `${days} hari lalu`
          } else if (hours > 0) {
            lastUsed = `${hours} jam lalu`
          } else if (minutes > 0) {
            lastUsed = `${minutes} menit lalu`
          } else {
            lastUsed = 'Baru saja'
          }
        }
        
        return {
          id: key.id,
          name: key.name,
          prefix: key.keyPrefix,
          createdAt: key.createdAt.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }),
          lastUsed,
          lastUsedAt: key.lastUsedAt,
          spentIdr: stats.totalCostIdr,
          active: key.isActive,
          expiresAt: key.expiresAt,
          packageId: key.packageId,
          package: packageInfo,
          hasUnlimitedQuota: key.hasUnlimitedQuota,
          quotaLimit: key.quotaLimit,
          quotaUsed: stats.quotaUsed,
          canQueryUserQuota: key.canQueryUserQuota,
          stats: {
            totalRequests: stats.totalRequests,
            totalTokens: stats.totalTokens,
            inputTokens: stats.inputTokens,
            outputTokens: stats.outputTokens,
          },
        }
      })
    )

    return NextResponse.json({
      success: true,
      data: keysWithStats,
    })
  } catch (error) {
    console.error('[API] Error fetching API keys:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch API keys',
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      userId, 
      name, 
      quantity = 1,
      expirationTime, // 'never', '1M', '1D', '1H', or ISO date string
      packageId, // User token package ID
      hasUnlimitedQuota = false,
      quotaLimit,
      canQueryUserQuota = false,
      mode = 'live',
    } = body

    if (!userId || !name) {
      return NextResponse.json(
        { success: false, error: 'userId and name required' },
        { status: 400 }
      )
    }

    // Parse expiration time
    let expiresAt: Date | null = null
    if (expirationTime && expirationTime !== 'never') {
      const now = new Date()
      
      switch (expirationTime) {
        case '1M':
          expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
          break
        case '1D':
          expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000)
          break
        case '1H':
          expiresAt = new Date(now.getTime() + 60 * 60 * 1000)
          break
        default:
          // Try to parse as ISO date string
          try {
            expiresAt = new Date(expirationTime)
            if (isNaN(expiresAt.getTime())) {
              expiresAt = null
            }
          } catch {
            expiresAt = null
          }
      }
    }

    // If quantity = 1, create single key and return full key
    if (quantity === 1) {
      const apiKey = await createApiKey({
        userId,
        name: name.trim(),
        mode,
        expiresAt,
        packageId: packageId || null,
        hasUnlimitedQuota,
        quotaLimit: hasUnlimitedQuota ? null : quotaLimit,
        canQueryUserQuota,
      })

      return NextResponse.json({
        success: true,
        data: {
          id: apiKey.id,
          name: apiKey.name,
          key: apiKey.key, // Return full key ONCE on creation
          prefix: apiKey.keyPrefix,
          createdAt: apiKey.createdAt,
          expiresAt: apiKey.expiresAt,
          isActive: apiKey.isActive,
        },
      })
    }

    // Bulk creation
    const result = await createApiKeysBulk({
      userId,
      baseName: name.trim(),
      quantity,
      mode,
      expiresAt,
      packageId: packageId || null,
      hasUnlimitedQuota,
      quotaLimit: hasUnlimitedQuota ? null : quotaLimit,
      canQueryUserQuota,
    })

    return NextResponse.json({
      success: true,
      data: {
        count: result.count,
        message: `${result.count} API keys created successfully`,
      },
    })
  } catch (error) {
    console.error('[API] Error creating API key:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create API key',
      },
      { status: 500 }
    )
  }
}
