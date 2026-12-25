import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserTotalActiveTokens } from '@/lib/db/token-package'

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId')
    if (!userId) {
      return NextResponse.json(
        { error: 'userId parameter is required' },
        { status: 400 }
      )
    }

    const now = new Date()
    const start24h = new Date(now.getTime() - 24 * 60 * 60 * 1000)

    const [
      user,
      activeTokenPackages,
      deposits,
      apiKeys,
      usageStats,
      hourlyLogs,
      providers,
    ] = await Promise.all([
      // Basic user info
      prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true, name: true, createdAt: true },
      }),
      // Active token packages (status = active)
      // Active token packages (not expired, still active)
      prisma.userTokenPackage.findMany({
        where: {
          userId,
          status: 'active',
        },
        select: {
          id: true,
          tokenCount: true,
          tokensRemaining: true,
          tokensUsed: true,
          expiresAt: true,
        },
        orderBy: { expiresAt: 'asc' },
      }),

      // Transaction deposits (successful top-ups)
      prisma.transaction.findMany({
        where: {
          userId,
          type: 'topup',
          paymentStatus: 'success',
        },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          amountIdr: true,
          paymentMethod: true,
          paymentStatus: true,
          createdAt: true,
        },
      }),

      // API keys for user
      prisma.apiKey.findMany({
        where: { userId },
        select: { id: true, isActive: true },
      }),

      // Usage aggregate for last 24h
      prisma.usageLog.aggregate({
        where: {
          userId,
          createdAt: { gte: start24h },
          statusCode: 200,
        },
        _sum: {
          inputTokens: true,
          outputTokens: true,
          totalTokens: true,
          totalCostIdr: true,
        },
        _avg: {
          responseTime: true,
        },
        _count: {
          id: true,
        },
      }),

      // Raw logs last 24h for hourly distribution chart
      prisma.usageLog.findMany({
        where: {
          userId,
          createdAt: { gte: start24h },
          statusCode: 200,
        },
        select: {
          createdAt: true,
          totalTokens: true,
        },
      }),

      // Active providers
      prisma.provider.findMany({
        where: { isActive: true, isAvailable: true },
        select: { name: true },
        orderBy: { name: 'asc' },
      }),
    ])

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const totalActiveTokens = await getUserTotalActiveTokens(userId)
    const totalTopupIdr = deposits.reduce((sum, d) => sum + d.amountIdr, 0)

    // Build 24 hourly slots (00:00 - 23:00) from usage logs in last 24h
    const hourly = Array.from({ length: 24 }, (_, hour) => ({
      hour,
      hourLabel: `${String(hour).padStart(2, '0')}:00`,
      requests: 0,
      _tokens: 0,
    }))
    for (const log of hourlyLogs) {
      const h = log.createdAt.getHours()
      hourly[h].requests += 1
      hourly[h]._tokens += log.totalTokens
    }
    const hourlySlots = hourly.map(({ _tokens, ...slot }) => ({
      ...slot,
      tokensK: Math.round((_tokens / 1000) * 10) / 10,
    }))

    const totalPurchasedTokens = activeTokenPackages.reduce(
      (sum, p) => sum + p.tokenCount,
      0
    )

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
      },
      balance: {
        totalActiveTokens,
        totalTopupIdr,
        expiresAt: activeTokenPackages[0]?.expiresAt ?? null,
      },
      deposits: deposits.map((d) => ({
        id: d.id,
        amountIdr: d.amountIdr,
        paymentMethod: d.paymentMethod,
        paymentStatus: d.paymentStatus,
        createdAt: d.createdAt,
      })),
      tokenPackages: {
        count: activeTokenPackages.length,
        totalPurchasedTokens,
      },
      apiKeys: {
        total: apiKeys.length,
        active: apiKeys.filter((k) => k.isActive).length,
      },
      usage24h: {
        totalRequests: usageStats._count.id ?? 0,
        inputTokens: usageStats._sum.inputTokens ?? 0,
        outputTokens: usageStats._sum.outputTokens ?? 0,
        totalTokens: usageStats._sum.totalTokens ?? 0,
        totalCostIdr: usageStats._sum.totalCostIdr ?? 0,
        avgLatencyMs: usageStats._avg.responseTime ?? 0,
      },
      hourly: hourlySlots,
      providers: providers.map((p) => p.name),
    })
  } catch (error) {
    console.error('Error fetching user stats:', error)
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to fetch user stats',
      },
      { status: 500 }
    )
  }
}
