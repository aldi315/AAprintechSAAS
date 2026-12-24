-- Isian form pemesanan undangan dari halaman publik /form
CREATE TABLE "InvitationOrder" (
  "id" TEXT NOT NULL,
  "customerName" TEXT NOT NULL,
  "whatsapp" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "data" JSONB NOT NULL,
  "weddingId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "InvitationOrder_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "InvitationOrder_createdAt_idx" ON "InvitationOrder"("createdAt");
