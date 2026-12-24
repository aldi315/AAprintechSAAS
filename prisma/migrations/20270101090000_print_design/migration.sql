-- Katalog undangan cetak
CREATE TABLE "PrintDesign" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "series" TEXT NOT NULL,
    "description" TEXT,
    "coverImage" TEXT NOT NULL,
    "pages" JSONB NOT NULL,
    "fold" TEXT NOT NULL DEFAULT 'side',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PrintDesign_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PrintDesign_slug_key" ON "PrintDesign"("slug");
