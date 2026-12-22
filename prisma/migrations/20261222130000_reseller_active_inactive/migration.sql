-- Reseller tidak lagi punya masa trial: status hanya ACTIVE atau INACTIVE.
-- Trial yang masih berjalan (atau tanpa batas waktu) → ACTIVE; selebihnya → INACTIVE.
UPDATE "Reseller"
SET "subscriptionStatus" = 'ACTIVE'
WHERE "subscriptionStatus" = 'TRIAL'
  AND ("trialEndsAt" IS NULL OR "trialEndsAt" > NOW());

UPDATE "Reseller"
SET "subscriptionStatus" = 'INACTIVE'
WHERE "subscriptionStatus" IN ('TRIAL', 'EXPIRED', 'CANCELLED');

UPDATE "Reseller" SET "trialEndsAt" = NULL WHERE "trialEndsAt" IS NOT NULL;
