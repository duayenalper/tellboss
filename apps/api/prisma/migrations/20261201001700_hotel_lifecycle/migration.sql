ALTER TABLE "Hotel" ADD COLUMN "servicePackage" TEXT,
ADD COLUMN "closureRequestedAt" TIMESTAMP(3), ADD COLUMN "closureRequestedBy" TEXT,
ADD COLUMN "exportPreparedAt" TIMESTAMP(3), ADD COLUMN "deliveryConfirmedAt" TIMESTAMP(3),
ADD COLUMN "accessEndedAt" TIMESTAMP(3), ADD COLUMN "plannedDeletionAt" TIMESTAMP(3);
ALTER TABLE "RecoveryFence" ADD COLUMN "accessReconciledAt" TIMESTAMP(3);
CREATE TABLE "HotelManagementEvent" (
 "id" TEXT PRIMARY KEY, "hotelId" TEXT NOT NULL REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 "actorUserId" TEXT NOT NULL, "kind" TEXT NOT NULL, "reason" TEXT NOT NULL, "result" TEXT NOT NULL,
 "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "HotelManagementEvent_hotelId_occurredAt_idx" ON "HotelManagementEvent"("hotelId","occurredAt");
