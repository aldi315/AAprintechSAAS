ALTER TABLE "Wedding" ADD COLUMN "publishedAt" TIMESTAMP(3);

-- Undangan yang sudah terbit: tanggal terbitnya tidak pernah dicatat. updatedAt tidak pernah
-- lebih awal dari saat terbit, jadi masa aktif pemiliknya tidak terpotong.
UPDATE "Wedding" SET "publishedAt" = "updatedAt" WHERE "status" = 'PUBLISHED';
