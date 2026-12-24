ALTER TABLE "User" ADD COLUMN "disabledAt" TIMESTAMP(3), ADD COLUMN "emailVerifiedAt" TIMESTAMP(3);

-- Akun lama: hanya login Google yang membuat pelanggan bertenant tanpa password
UPDATE "User" SET "emailVerifiedAt" = "createdAt"
WHERE "role" = 'MEMBER' AND "password" IS NULL AND "tenantId" IS NOT NULL;

-- Akun lama: akun dibuat tepat setelah kode pendaftaran untuk email itu dipakai.
-- Kode yang diganti kode baru juga ditandai terpakai, jadi waktunya harus berdekatan.
UPDATE "User" u SET "emailVerifiedAt" = o."consumedAt"
FROM "EmailOtp" o
WHERE u."emailVerifiedAt" IS NULL AND o."purpose" = 'register' AND o."email" = lower(u."email")
  AND o."consumedAt" BETWEEN u."createdAt" - INTERVAL '30 seconds' AND u."createdAt" + INTERVAL '1 second'
  AND NOT EXISTS (
    SELECT 1 FROM "EmailOtp" n
    WHERE n."email" = o."email" AND n."purpose" = 'register' AND n."createdAt" > o."createdAt" AND n."createdAt" <= u."createdAt"
  );
