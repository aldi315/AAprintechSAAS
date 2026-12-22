-- AlterTable
ALTER TABLE "Wedding" ADD COLUMN "guestKey" TEXT;

-- CreateIndex
CREATE INDEX "Wedding_guestKey_idx" ON "Wedding"("guestKey");
