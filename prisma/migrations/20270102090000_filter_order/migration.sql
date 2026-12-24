-- Filter Selfie milik pemesan
CREATE TABLE "FilterOrder" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "design" TEXT NOT NULL,
    "names" TEXT NOT NULL,
    "eventDate" DATE NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FilterOrder_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "FilterOrder_slug_key" ON "FilterOrder"("slug");
