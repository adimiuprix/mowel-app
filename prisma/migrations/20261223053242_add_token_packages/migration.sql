-- CreateTable
CREATE TABLE "token_package" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "tokenCount" INTEGER NOT NULL,
    "tokenLabel" TEXT NOT NULL,
    "tokenCompact" TEXT NOT NULL,
    "priceIdr" INTEGER NOT NULL,
    "subtitle" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isPopular" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "validityDays" INTEGER NOT NULL DEFAULT 30,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "token_package_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_token_package" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "packageId" TEXT NOT NULL,
    "priceIdrPaid" INTEGER NOT NULL,
    "tokenCount" INTEGER NOT NULL,
    "tokensUsed" INTEGER NOT NULL DEFAULT 0,
    "tokensRemaining" INTEGER NOT NULL,
    "validityDays" INTEGER NOT NULL,
    "purchasedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "activatedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'active',
    "lockStatus" TEXT NOT NULL DEFAULT 'Active',
    "paymentMethod" TEXT NOT NULL,
    "paymentNetwork" TEXT,
    "paymentId" TEXT,
    "paymentStatus" TEXT NOT NULL DEFAULT 'pending',
    "usdtAmount" DOUBLE PRECISION,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_token_package_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "token_package_slug_key" ON "token_package"("slug");

-- CreateIndex
CREATE INDEX "token_package_isActive_idx" ON "token_package"("isActive");

-- CreateIndex
CREATE INDEX "token_package_sortOrder_idx" ON "token_package"("sortOrder");

-- CreateIndex
CREATE INDEX "user_token_package_userId_idx" ON "user_token_package"("userId");

-- CreateIndex
CREATE INDEX "user_token_package_packageId_idx" ON "user_token_package"("packageId");

-- CreateIndex
CREATE INDEX "user_token_package_status_idx" ON "user_token_package"("status");

-- CreateIndex
CREATE INDEX "user_token_package_expiresAt_idx" ON "user_token_package"("expiresAt");

-- AddForeignKey
ALTER TABLE "user_token_package" ADD CONSTRAINT "user_token_package_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_token_package" ADD CONSTRAINT "user_token_package_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "token_package"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
