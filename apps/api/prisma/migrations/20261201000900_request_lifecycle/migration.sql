ALTER TYPE "RequestStatus" ADD VALUE 'WAITING';
ALTER TYPE "RequestStatus" ADD VALUE 'CLOSED';
ALTER TYPE "RequestChannel" ADD VALUE 'TRACKING';
ALTER TYPE "RequestEventType" ADD VALUE 'WAIT_STARTED';
ALTER TYPE "RequestEventType" ADD VALUE 'WAIT_ENDED';
ALTER TYPE "RequestEventType" ADD VALUE 'DISPUTED';
ALTER TYPE "RequestEventType" ADD VALUE 'CLOSED_APPROVED';
ALTER TYPE "RequestEventType" ADD VALUE 'CLOSED_AUTO';
ALTER TABLE "Hotel" ADD COLUMN "objectionWindowMinutes" INTEGER;
ALTER TABLE "Request" ADD COLUMN "objectionDeadline" TIMESTAMP(3), ADD COLUMN "closedAt" TIMESTAMP(3),
  ADD COLUMN "waitingSince" TIMESTAMP(3), ADD COLUMN "waitingReason" TEXT,
  ADD COLUMN "resolutionCycle" INTEGER NOT NULL DEFAULT 0, ADD COLUMN "previousRequestId" TEXT;
ALTER TABLE "RequestEvent" ADD COLUMN "guestMessage" TEXT, ADD COLUMN "internalNote" TEXT,
  ADD COLUMN "resolutionCycle" INTEGER NOT NULL DEFAULT 0, ADD COLUMN "objectionDeadline" TIMESTAMP(3);
UPDATE "RequestEvent" e SET "guestMessage"=r."guestMessage", "internalNote"=r."internalNote" FROM "Request" r
WHERE e."hotelId"=r."hotelId" AND e."requestId"=r.id AND e.type='RESOLVED';
DROP INDEX "RequestEvent_one_resolution";
CREATE UNIQUE INDEX "RequestEvent_one_resolution_per_cycle" ON "RequestEvent"("hotelId","requestId","resolutionCycle") WHERE type='RESOLVED';
CREATE UNIQUE INDEX "Request_hotelId_previousRequestId_key" ON "Request"("hotelId","previousRequestId");
CREATE INDEX "Request_status_objectionDeadline_idx" ON "Request"("status","objectionDeadline");
ALTER TABLE "Request" ADD CONSTRAINT "Request_hotelId_previousRequestId_fkey" FOREIGN KEY ("hotelId","previousRequestId") REFERENCES "Request"("hotelId","id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Hotel" ADD CONSTRAINT "Hotel_objectionWindowMinutes_check" CHECK ("objectionWindowMinutes" IS NULL OR "objectionWindowMinutes" BETWEEN 1 AND 525600);
