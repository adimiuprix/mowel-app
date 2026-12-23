-- AlterTable
ALTER TABLE "api_key" ADD COLUMN     "allowedModels" TEXT,
ADD COLUMN     "canQueryUserQuota" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "expiresAt" TIMESTAMP(3),
ADD COLUMN     "hasUnlimitedQuota" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "quotaLimit" INTEGER,
ADD COLUMN     "quotaUsed" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "api_key_expiresAt_idx" ON "api_key"("expiresAt");
