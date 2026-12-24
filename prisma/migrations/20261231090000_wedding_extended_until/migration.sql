-- Perpanjangan masa aktif oleh admin; NULL = mengikuti hitungan biasa
ALTER TABLE "Wedding" ADD COLUMN "extendedUntil" TIMESTAMP(3);
