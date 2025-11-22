/*
  Warnings:

  - You are about to drop the column `createdAt` on the `ProductItem` table. All the data in the column will be lost.
  - You are about to drop the column `position` on the `ProductItem` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `ProductItem` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[productId,colorId,sizeId]` on the table `ProductItem` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name]` on the table `Role` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."ProductItem_colorId_idx";

-- DropIndex
DROP INDEX "public"."ProductItem_productId_idx";

-- DropIndex
DROP INDEX "public"."ProductItem_sizeId_idx";

-- DropIndex
DROP INDEX "public"."ProductItem_status_idx";

-- AlterTable
ALTER TABLE "public"."Asset" ADD COLUMN     "publicId" VARCHAR(255);

-- AlterTable
ALTER TABLE "public"."Product" ADD COLUMN     "thumbnailAssetId" BIGINT;

-- AlterTable
ALTER TABLE "public"."ProductItem" DROP COLUMN "createdAt",
DROP COLUMN "position",
DROP COLUMN "updatedAt",
ALTER COLUMN "quantity" SET DEFAULT 0;

-- CreateIndex
CREATE INDEX "Product_thumbnailAssetId_idx" ON "public"."Product"("thumbnailAssetId");

-- CreateIndex
CREATE UNIQUE INDEX "ProductItem_productId_colorId_sizeId_key" ON "public"."ProductItem"("productId", "colorId", "sizeId");

-- CreateIndex
CREATE UNIQUE INDEX "Role_name_key" ON "public"."Role"("name");

-- AddForeignKey
ALTER TABLE "public"."Product" ADD CONSTRAINT "Product_thumbnailAssetId_fkey" FOREIGN KEY ("thumbnailAssetId") REFERENCES "public"."Asset"("id") ON DELETE SET NULL ON UPDATE CASCADE;
