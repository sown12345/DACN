/*
  Warnings:

  - You are about to drop the column `genders` on the `Customer` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "public"."Gender" AS ENUM ('MALE', 'FEMALE', 'OTHER');

-- AlterTable
ALTER TABLE "public"."Customer" DROP COLUMN "genders",
ADD COLUMN     "gender" "public"."Gender";
