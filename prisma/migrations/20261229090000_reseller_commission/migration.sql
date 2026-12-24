-- Pelanggan reseller membayar harga jual ke AA Printech; selisihnya menjadi saldo komisi reseller
CREATE TYPE "PayoutStatus" AS ENUM ('PENDING', 'PAID', 'REJECTED');

ALTER TABLE "Wedding" ADD COLUMN "commission" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "ResellerCommission" (
    "id" TEXT NOT NULL,
    "resellerId" TEXT NOT NULL,
    "weddingId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "voidedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ResellerCommission_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "ResellerCommission_weddingId_key" ON "ResellerCommission"("weddingId");
CREATE INDEX "ResellerCommission_resellerId_createdAt_idx" ON "ResellerCommission"("resellerId", "createdAt");
ALTER TABLE "ResellerCommission" ADD CONSTRAINT "ResellerCommission_resellerId_fkey" FOREIGN KEY ("resellerId") REFERENCES "Reseller"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "ResellerPayout" (
    "id" TEXT NOT NULL,
    "resellerId" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "status" "PayoutStatus" NOT NULL DEFAULT 'PENDING',
    "bank" TEXT NOT NULL,
    "accountNumber" TEXT NOT NULL,
    "accountHolder" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),

    CONSTRAINT "ResellerPayout_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ResellerPayout_resellerId_createdAt_idx" ON "ResellerPayout"("resellerId", "createdAt");
CREATE INDEX "ResellerPayout_status_idx" ON "ResellerPayout"("status");
ALTER TABLE "ResellerPayout" ADD CONSTRAINT "ResellerPayout_resellerId_fkey" FOREIGN KEY ("resellerId") REFERENCES "Reseller"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Draft pelanggan reseller yang belum dibayar: ikut harga jual. Yang sudah lunas dulu dibayar tanpa komisi.
UPDATE "Wedding" w SET
  "price" = GREATEST(t."price", t."resellerPrice"),
  "commission" = GREATEST(t."price", t."resellerPrice") - t."resellerPrice"
FROM "Template" t, "Reseller" r, "User" o
WHERE t."id" = w."templateId" AND r."id" = w."resellerId" AND o."id" = r."ownerId"
  AND o."role" <> 'SUPER_ADMIN' AND w."customerId" IS NOT NULL AND w."paidAt" IS NULL AND w."status" = 'DRAFT';
