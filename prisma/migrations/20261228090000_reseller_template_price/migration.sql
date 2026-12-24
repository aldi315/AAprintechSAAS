-- Harga jual per template yang ditentukan reseller untuk pelanggannya
CREATE TABLE "ResellerTemplatePrice" (
  "resellerId" TEXT NOT NULL,
  "templateId" TEXT NOT NULL,
  "price" INTEGER NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ResellerTemplatePrice_pkey" PRIMARY KEY ("resellerId", "templateId")
);
CREATE INDEX "ResellerTemplatePrice_templateId_idx" ON "ResellerTemplatePrice"("templateId");
ALTER TABLE "ResellerTemplatePrice" ADD CONSTRAINT "ResellerTemplatePrice_resellerId_fkey" FOREIGN KEY ("resellerId") REFERENCES "Reseller"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ResellerTemplatePrice" ADD CONSTRAINT "ResellerTemplatePrice_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "Template"("id") ON DELETE CASCADE ON UPDATE CASCADE;
