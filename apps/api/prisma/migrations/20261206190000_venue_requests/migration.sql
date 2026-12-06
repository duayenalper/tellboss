CREATE TYPE "VenueRequestStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CANCELLED');
CREATE TYPE "VenueRequestKind" AS ENUM ('housekeeping', 'frontdesk', 'maintenance', 'amenity', 'other');

CREATE TABLE "VenueRequest" (
    "id" TEXT NOT NULL,
    "venueId" TEXT NOT NULL,
    "servicePointId" TEXT NOT NULL,
    "kind" "VenueRequestKind" NOT NULL DEFAULT 'other',
    "department" TEXT,
    "status" "VenueRequestStatus" NOT NULL DEFAULT 'OPEN',
    "version" INTEGER NOT NULL DEFAULT 1,
    "idempotencyKey" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "VenueRequest_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "VenueRequest_venueId_idempotencyKey_key" ON "VenueRequest"("venueId", "idempotencyKey");
CREATE INDEX "VenueRequest_venueId_status_createdAt_idx" ON "VenueRequest"("venueId", "status", "createdAt");
CREATE INDEX "VenueRequest_servicePointId_createdAt_idx" ON "VenueRequest"("servicePointId", "createdAt");

ALTER TABLE "VenueRequest" ADD CONSTRAINT "VenueRequest_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "VenueRequest" ADD CONSTRAINT "VenueRequest_servicePointId_fkey" FOREIGN KEY ("servicePointId") REFERENCES "ServicePoint"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
