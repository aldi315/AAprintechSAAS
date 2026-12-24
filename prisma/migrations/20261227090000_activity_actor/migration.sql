-- Log aktivitas mencatat pelakunya. Nama & email disalin, supaya tetap terbaca setelah akunnya dihapus.
ALTER TABLE "ActivityLog"
  ADD COLUMN "userId" TEXT,
  ADD COLUMN "actorName" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "actorEmail" TEXT,
  ADD COLUMN "actorRole" TEXT,
  ADD COLUMN "detail" TEXT NOT NULL DEFAULT '',
  ALTER COLUMN "metadata" SET DEFAULT '{}',
  ALTER COLUMN "resellerId" DROP NOT NULL;

-- Toko yang dihapus tidak ikut menghapus riwayatnya
ALTER TABLE "ActivityLog" DROP CONSTRAINT "ActivityLog_resellerId_fkey";
ALTER TABLE "ActivityLog" ADD CONSTRAINT "ActivityLog_resellerId_fkey"
  FOREIGN KEY ("resellerId") REFERENCES "Reseller"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "ActivityLog_createdAt_idx" ON "ActivityLog"("createdAt");
CREATE INDEX "ActivityLog_userId_createdAt_idx" ON "ActivityLog"("userId", "createdAt");
