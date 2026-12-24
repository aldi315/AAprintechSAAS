-- Buku tamu digital: tautan scan untuk resepsionis, dan catatan tamu yang datang
CREATE TABLE "CheckInLink" (
  "weddingId" TEXT NOT NULL,
  "token" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CheckInLink_pkey" PRIMARY KEY ("weddingId")
);
CREATE UNIQUE INDEX "CheckInLink_token_key" ON "CheckInLink"("token");
ALTER TABLE "CheckInLink" ADD CONSTRAINT "CheckInLink_weddingId_fkey" FOREIGN KEY ("weddingId") REFERENCES "Wedding"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "CheckIn" (
  "guestId" TEXT NOT NULL,
  "people" INTEGER NOT NULL DEFAULT 1,
  "arrivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CheckIn_pkey" PRIMARY KEY ("guestId")
);
ALTER TABLE "CheckIn" ADD CONSTRAINT "CheckIn_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES "InvitationGuest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
