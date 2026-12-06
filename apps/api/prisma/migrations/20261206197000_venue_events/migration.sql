-- CreateTable
CREATE TABLE "VenueEvent" (
    "id" TEXT NOT NULL,
    "venueId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "servicePointId" TEXT,
    "aggregateType" TEXT,
    "aggregateId" TEXT,
    "payload" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VenueEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VenueEvent_venueId_createdAt_idx" ON "VenueEvent"("venueId", "createdAt");

-- CreateIndex
CREATE INDEX "VenueEvent_venueId_type_createdAt_idx" ON "VenueEvent"("venueId", "type", "createdAt");

-- AddForeignKey
ALTER TABLE "VenueEvent" ADD CONSTRAINT "VenueEvent_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE CASCADE ON UPDATE CASCADE;
