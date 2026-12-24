-- Bagian reseller dari harga fitur tambahan, dalam persen dan dicatat saat fiturnya dipilih
ALTER TABLE "WeddingFeature" ADD COLUMN "resellerPercent" INTEGER NOT NULL DEFAULT 0;

-- Persen awal; diubah Super Admin di Pengaturan
INSERT INTO "SiteSetting" ("key", "value", "updatedAt") VALUES ('feature.resellerPercent', '50', CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO NOTHING;

-- Fitur yang sudah dipilih pelanggan reseller tetapi belum dibayar ikut mendapat bagian reseller
UPDATE "WeddingFeature" f SET "resellerPercent" = 50
FROM "Wedding" w JOIN "Reseller" r ON r."id" = w."resellerId" JOIN "User" u ON u."id" = r."ownerId"
WHERE w."id" = f."weddingId" AND f."paidAt" IS NULL AND w."customerId" IS NOT NULL AND u."role" <> 'SUPER_ADMIN';
