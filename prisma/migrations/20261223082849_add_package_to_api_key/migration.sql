/*
  Warnings:

  - You are about to drop the column `allowedModels` on the `api_key` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "api_key" DROP COLUMN "allowedModels",
ADD COLUMN     "packageId" INTEGER;

-- CreateIndex
CREATE INDEX "api_key_packageId_idx" ON "api_key"("packageId");

-- AddForeignKey
ALTER TABLE "api_key" ADD CONSTRAINT "api_key_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "user_token_package"("id") ON DELETE SET NULL ON UPDATE CASCADE;
