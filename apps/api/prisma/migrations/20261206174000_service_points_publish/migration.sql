CREATE TYPE "ServicePointKind" AS ENUM ('table', 'counter', 'room');

CREATE TABLE "ServicePoint" (
    "id" TEXT NOT NULL,
    "venueId" TEXT NOT NULL,
    "kind" "ServicePointKind" NOT NULL,
    "label" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ServicePoint_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ServicePoint_venueId_active_idx" ON "ServicePoint"("venueId", "active");
ALTER TABLE "ServicePoint" ADD CONSTRAINT "ServicePoint_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "Publication" (
    "id" TEXT NOT NULL,
    "venueId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "menuVersionId" TEXT NOT NULL,
    "revision" INTEGER NOT NULL,
    "manifestPath" TEXT NOT NULL,
    "snapshotPath" TEXT NOT NULL,
    "contentChecksum" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Publication_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Publication_venueId_createdAt_idx" ON "Publication"("venueId", "createdAt");
CREATE INDEX "Publication_slug_idx" ON "Publication"("slug");
ALTER TABLE "Publication" ADD CONSTRAINT "Publication_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
