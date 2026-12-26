import { prisma } from "@/lib/prisma";

// Check if user is admin
export async function isUserAdmin(email: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { isAdmin: true },
  });
  
  return user?.isAdmin ?? false;
}

// Dashboard Stats
export async function getAdminDashboardStats() {
  const [totalUsers, totalRevenue, activeModels, totalApiKeys] = await Promise.all([
    prisma.user.count(),
    prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { status: "SUCCESS" },
    }),
    prisma.model.count({ where: { isActive: true } }),
    prisma.apiKey.count({ where: { isActive: true } }),
  ]);

  const revenueThisMonth = await prisma.transaction.aggregate({
    _sum: { amount: true },
    where: {
      status: "SUCCESS",
      createdAt: {
        gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      },
    },
  });

  const newUsersThisMonth = await prisma.user.count({
    where: {
      createdAt: {
        gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      },
    },
  });

  return {
    totalUsers,
    totalRevenue: totalRevenue._sum.amount || 0,
    revenueThisMonth: revenueThisMonth._sum.amount || 0,
    newUsersThisMonth,
    activeModels,
    totalApiKeys,
  };
}

// User Management
export async function getAdminUsers(params: {
  page?: number;
  limit?: number;
  search?: string;
}) {
  const page = params.page || 1;
  const limit = params.limit || 20;
  const skip = (page - 1) * limit;

  const where = params.search
    ? {
        OR: [
          { email: { contains: params.search, mode: "insensitive" as const } },
          { name: { contains: params.search, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: {
            apiKeys: true,
            transactions: true,
          },
        },
      },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getAdminUserDetail(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      apiKeys: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      transactions: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      tokenPackages: {
        orderBy: { createdAt: "desc" },
        include: {
          package: true,
        },
      },
    },
  });

  if (!user) return null;

  const totalSpent = await prisma.transaction.aggregate({
    where: { userId, status: "SUCCESS" },
    _sum: { amount: true },
  });

  const totalTokensUsed = await prisma.usageLog.aggregate({
    where: { userId },
    _sum: {
      inputTokens: true,
      outputTokens: true,
    },
  });

  return {
    ...user,
    stats: {
      totalSpent: totalSpent._sum.amount || 0,
      totalTokensUsed:
        (totalTokensUsed._sum.inputTokens || 0) +
        (totalTokensUsed._sum.outputTokens || 0),
    },
  };
}

export async function updateUserStatus(userId: string, isActive: boolean) {
  // Deactivate all API keys if user is being deactivated
  if (!isActive) {
    await prisma.apiKey.updateMany({
      where: { userId },
      data: { isActive: false },
    });
  }

  return prisma.user.update({
    where: { id: userId },
    data: { isActive },
  });
}

// Model Management
export async function getAdminModels(params: { page?: number; limit?: number }) {
  const page = params.page || 1;
  const limit = params.limit || 20;
  const skip = (page - 1) * limit;

  const [models, total] = await Promise.all([
    prisma.model.findMany({
      skip,
      take: limit,
      orderBy: { name: "asc" },
    }),
    prisma.model.count(),
  ]);

  return {
    models,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function updateModel(
  modelId: string,
  data: {
    name?: string;
    description?: string;
    openRouterModelName?: string;
    inputPricePerToken?: number;
    outputPricePerToken?: number;
    isActive?: boolean;
  }
) {
  return prisma.model.update({
    where: { id: modelId },
    data,
  });
}

// Token Package Management
export async function getAdminPackages(params: {
  page?: number;
  limit?: number;
}) {
  const page = params.page || 1;
  const limit = params.limit || 20;
  const skip = (page - 1) * limit;

  const [packages, total] = await Promise.all([
    prisma.tokenPackage.findMany({
      skip,
      take: limit,
      orderBy: { tokens: "asc" },
      include: {
        _count: {
          select: {
            userPackages: true,
          },
        },
      },
    }),
    prisma.tokenPackage.count(),
  ]);

  return {
    packages,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function updatePackage(
  packageId: string,
  data: {
    name?: string;
    description?: string;
    tokens?: number;
    price?: number;
    isActive?: boolean;
  }
) {
  return prisma.tokenPackage.update({
    where: { id: packageId },
    data,
  });
}

export async function createPackage(data: {
  name: string;
  description?: string;
  tokens: number;
  price: number;
  isActive?: boolean;
}) {
  return prisma.tokenPackage.create({
    data,
  });
}

export async function deletePackage(packageId: string) {
  return prisma.tokenPackage.delete({
    where: { id: packageId },
  });
}

// Analytics
export async function getAdminAnalytics(params: { days?: number }) {
  const days = params.days || 30;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const dailyRevenue = await prisma.$queryRaw<
    Array<{ date: Date; revenue: number }>
  >`
    SELECT 
      DATE(created_at) as date,
      SUM(amount) as revenue
    FROM "Transaction"
    WHERE status = 'SUCCESS' 
      AND created_at >= ${startDate}
    GROUP BY DATE(created_at)
    ORDER BY date ASC
  `;

  const dailyUsers = await prisma.$queryRaw<
    Array<{ date: Date; users: number }>
  >`
    SELECT 
      DATE(created_at) as date,
      COUNT(*) as users
    FROM "User"
    WHERE created_at >= ${startDate}
    GROUP BY DATE(created_at)
    ORDER BY date ASC
  `;

  const topModels = await prisma.usageLog.groupBy({
    by: ["modelId"],
    _count: { id: true },
    _sum: {
      inputTokens: true,
      outputTokens: true,
    },
    where: {
      createdAt: { gte: startDate },
    },
    orderBy: {
      _count: { id: "desc" },
    },
    take: 10,
  });

  const modelDetails = await prisma.model.findMany({
    where: {
      id: { in: topModels.map((m) => m.modelId) },
    },
    select: { id: true, name: true },
  });

  const topModelsWithNames = topModels.map((model) => ({
    ...model,
    name: modelDetails.find((m) => m.id === model.modelId)?.name || "Unknown",
  }));

  return {
    dailyRevenue,
    dailyUsers,
    topModels: topModelsWithNames,
  };
}

// Transactions
export async function getAdminTransactions(params: {
  page?: number;
  limit?: number;
  status?: string;
}) {
  const page = params.page || 1;
  const limit = params.limit || 20;
  const skip = (page - 1) * limit;

  const where = params.status ? { status: params.status } : {};

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            email: true,
            name: true,
          },
        },
        package: {
          select: {
            name: true,
            tokens: true,
          },
        },
      },
    }),
    prisma.transaction.count({ where }),
  ]);

  return {
    transactions,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// API Keys
export async function getAdminApiKeys(params: {
  page?: number;
  limit?: number;
  search?: string;
}) {
  const page = params.page || 1;
  const limit = params.limit || 20;
  const skip = (page - 1) * limit;

  const where = params.search
    ? {
        OR: [
          { name: { contains: params.search, mode: "insensitive" as const } },
          {
            user: {
              email: { contains: params.search, mode: "insensitive" as const },
            },
          },
        ],
      }
    : {};

  const [apiKeys, total] = await Promise.all([
    prisma.apiKey.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            email: true,
            name: true,
          },
        },
        _count: {
          select: {
            usageLogs: true,
          },
        },
      },
    }),
    prisma.apiKey.count({ where }),
  ]);

  return {
    apiKeys,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// Top Users
export async function getTopUsers(limit: number = 10) {
  const topSpenders = await prisma.transaction.groupBy({
    by: ["userId"],
    _sum: { amount: true },
    where: { status: "SUCCESS" },
    orderBy: {
      _sum: { amount: "desc" },
    },
    take: limit,
  });

  const userIds = topSpenders.map((u) => u.userId);
  const users = await prisma.user.findMany({
    where: { id: { in: userIds } },
    select: {
      id: true,
      email: true,
      name: true,
    },
  });

  return topSpenders.map((spender) => ({
    user: users.find((u) => u.id === spender.userId),
    totalSpent: spender._sum.amount || 0,
  }));
}

// Revenue by period
export async function getRevenueByPeriod(period: "day" | "week" | "month") {
  const now = new Date();
  let startDate: Date;

  switch (period) {
    case "day":
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case "week":
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 7);
      break;
    case "month":
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
  }

  const revenue = await prisma.transaction.aggregate({
    _sum: { amount: true },
    where: {
      status: "SUCCESS",
      createdAt: { gte: startDate },
    },
  });

  return revenue._sum.amount || 0;
}
