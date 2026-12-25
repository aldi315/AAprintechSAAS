-- Bucket "aaprintech" sudah tidak ada; berkasnya ada di "undangan-aaprintech" dengan nama yang sama.
-- Garis miring di akhir pola menjaga bucket lain (mis. "aaprintech-toko") tidak ikut terganti.

UPDATE "Reseller"
SET "settings" = replace("settings"::text, 'https://bucket.nextgeneration.id/aaprintech/', 'https://bucket.nextgeneration.id/undangan-aaprintech/')::jsonb
WHERE "settings"::text LIKE '%https://bucket.nextgeneration.id/aaprintech/%';

UPDATE "SiteSetting"
SET "value" = replace("value", 'https://bucket.nextgeneration.id/aaprintech/', 'https://bucket.nextgeneration.id/undangan-aaprintech/')
WHERE "value" LIKE '%https://bucket.nextgeneration.id/aaprintech/%';

UPDATE "Payment"
SET "payload" = replace("payload"::text, 'https://bucket.nextgeneration.id/aaprintech/', 'https://bucket.nextgeneration.id/undangan-aaprintech/')::jsonb
WHERE "payload"::text LIKE '%https://bucket.nextgeneration.id/aaprintech/%';
