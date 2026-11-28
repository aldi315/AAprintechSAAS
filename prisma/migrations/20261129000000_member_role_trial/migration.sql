-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'MEMBER';

-- AlterTable
ALTER TABLE "Reseller" ADD COLUMN "trialEndsAt" TIMESTAMP(3);
