-- Pesanan dari form toko reseller; NULL = form milik AA Printech
ALTER TABLE "InvitationOrder" ADD COLUMN "resellerId" TEXT;
CREATE INDEX "InvitationOrder_resellerId_createdAt_idx" ON "InvitationOrder"("resellerId", "createdAt");
ALTER TABLE "InvitationOrder" ADD CONSTRAINT "InvitationOrder_resellerId_fkey" FOREIGN KEY ("resellerId") REFERENCES "Reseller"("id") ON DELETE CASCADE ON UPDATE CASCADE;
