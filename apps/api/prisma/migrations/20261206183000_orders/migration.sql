CREATE TYPE "VenueOrderStatus" AS ENUM ('RECEIVED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED');

CREATE TABLE "VenueOrder" (
    "id" TEXT NOT NULL,
    "venueId" TEXT NOT NULL,
    "servicePointId" TEXT NOT NULL,
    "status" "VenueOrderStatus" NOT NULL DEFAULT 'RECEIVED',
    "version" INTEGER NOT NULL DEFAULT 1,
    "idempotencyKey" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "VenueOrder_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "VenueOrderItem" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitPriceMinor" INTEGER NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "VenueOrderItem_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "VenueOrder_venueId_idempotencyKey_key" ON "VenueOrder"("venueId", "idempotencyKey");
CREATE INDEX "VenueOrder_venueId_status_createdAt_idx" ON "VenueOrder"("venueId", "status", "createdAt");
CREATE INDEX "VenueOrder_servicePointId_createdAt_idx" ON "VenueOrder"("servicePointId", "createdAt");
CREATE INDEX "VenueOrderItem_orderId_idx" ON "VenueOrderItem"("orderId");

ALTER TABLE "VenueOrder" ADD CONSTRAINT "VenueOrder_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "VenueOrder" ADD CONSTRAINT "VenueOrder_servicePointId_fkey" FOREIGN KEY ("servicePointId") REFERENCES "ServicePoint"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "VenueOrderItem" ADD CONSTRAINT "VenueOrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "VenueOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
