/*
  Warnings:

  - A unique constraint covering the columns `[productId,assetId]` on the table `ProductAssets` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "ProductAssets_productId_assetId_key" ON "public"."ProductAssets"("productId", "assetId");
