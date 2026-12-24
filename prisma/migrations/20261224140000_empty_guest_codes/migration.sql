-- RSVP tanpa tautan pribadi pernah tersimpan dengan kode kosong
UPDATE "InvitationGuest" SET "guestCode" = upper(substr(md5("id" || random()::text), 1, 10)) WHERE "guestCode" = '';
