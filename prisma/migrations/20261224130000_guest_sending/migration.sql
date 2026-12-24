-- Teks pengantar per undangan, dan penanda tamu yang undangannya sudah dikirim
ALTER TABLE "Wedding" ADD COLUMN "guestMessage" TEXT;
ALTER TABLE "InvitationGuest" ADD COLUMN "sentAt" TIMESTAMP(3);
