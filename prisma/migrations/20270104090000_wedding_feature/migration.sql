-- Fitur tambahan berbayar per undangan (QR Check-in, Filter Selfie)
CREATE TABLE "WeddingFeature" (
    "weddingId" TEXT NOT NULL,
    "feature" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WeddingFeature_pkey" PRIMARY KEY ("weddingId", "feature")
);
ALTER TABLE "WeddingFeature" ADD CONSTRAINT "WeddingFeature_weddingId_fkey" FOREIGN KEY ("weddingId") REFERENCES "Wedding"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Harga awal; diubah Super Admin di Pengaturan
INSERT INTO "SiteSetting" ("key", "value", "updatedAt") VALUES
    ('feature.qr.price', '20000', CURRENT_TIMESTAMP),
    ('feature.selfie.price', '20000', CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO NOTHING;

-- Undangan yang sudah dibayar, terbit, atau memakai buku tamu dijual saat QR masih termasuk harga
INSERT INTO "WeddingFeature" ("weddingId", "feature", "price", "paidAt")
SELECT "id", 'qr', 0, CURRENT_TIMESTAMP FROM "Wedding"
WHERE "paidAt" IS NOT NULL OR "publishedAt" IS NOT NULL OR "id" IN (SELECT "weddingId" FROM "CheckInLink");
