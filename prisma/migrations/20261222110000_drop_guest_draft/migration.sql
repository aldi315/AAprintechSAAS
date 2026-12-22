-- Fitur draft tamu (/coba) dibatalkan: pelanggan baru mendaftar dulu.
-- DropIndex
DROP INDEX IF EXISTS "Wedding_guestKey_idx";

-- AlterTable
ALTER TABLE "Wedding" DROP COLUMN IF EXISTS "guestKey";
