-- CreateEnum
CREATE TYPE "public"."PaymentMethod" AS ENUM ('CASH', 'VNPAY');

-- AlterTable
ALTER TABLE "public"."Order" ADD COLUMN     "paymentMethod" "public"."PaymentMethod" NOT NULL DEFAULT 'CASH';
