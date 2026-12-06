CREATE TYPE "MenuVersionStatus" AS ENUM ('draft', 'published', 'archived');

CREATE TABLE "MenuVersion" (
    "id" TEXT NOT NULL,
    "venueId" TEXT NOT NULL,
    "status" "MenuVersionStatus" NOT NULL DEFAULT 'draft',
    "revision" INTEGER NOT NULL DEFAULT 1,
    "venueName" TEXT NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'TRY',
    "sourceJson" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "publishedAt" TIMESTAMP(3),
    CONSTRAINT "MenuVersion_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "MenuVersion_venueId_status_idx" ON "MenuVersion"("venueId", "status");
CREATE UNIQUE INDEX "MenuVersion_venueId_revision_key" ON "MenuVersion"("venueId", "revision");

CREATE TABLE "MenuItemRow" (
    "id" TEXT NOT NULL,
    "menuVersionId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "subcategory" TEXT,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "priceMinor" INTEGER,
    "available" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "MenuItemRow_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "MenuItemRow_menuVersionId_idx" ON "MenuItemRow"("menuVersionId");

ALTER TABLE "MenuVersion" ADD CONSTRAINT "MenuVersion_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "MenuItemRow" ADD CONSTRAINT "MenuItemRow_menuVersionId_fkey" FOREIGN KEY ("menuVersionId") REFERENCES "MenuVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
