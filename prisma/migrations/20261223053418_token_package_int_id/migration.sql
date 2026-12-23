/*
  Warnings:

  - The primary key for the `token_package` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `token_package` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Changed the type of `packageId` on the `user_token_package` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- DropForeignKey
ALTER TABLE "user_token_package" DROP CONSTRAINT "user_token_package_packageId_fkey";

-- AlterTable
ALTER TABLE "token_package" DROP CONSTRAINT "token_package_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "token_package_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "user_token_package" DROP COLUMN "packageId",
ADD COLUMN     "packageId" INTEGER NOT NULL;

-- CreateIndex
CREATE INDEX "user_token_package_packageId_idx" ON "user_token_package"("packageId");

-- AddForeignKey
ALTER TABLE "user_token_package" ADD CONSTRAINT "user_token_package_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "token_package"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
