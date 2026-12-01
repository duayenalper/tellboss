ALTER TABLE "Request" ADD COLUMN "responsibleUserId" TEXT, ADD COLUMN "firstClaimedAt" TIMESTAMP(3);
ALTER TABLE "RequestEvent" ADD COLUMN "actorUserId" TEXT;
ALTER TABLE "Request" ADD CONSTRAINT "Request_responsibleUserId_hotelId_fkey" FOREIGN KEY ("responsibleUserId", "hotelId") REFERENCES "Membership"("userId", "hotelId") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "RequestEvent" ADD CONSTRAINT "RequestEvent_actorUserId_hotelId_fkey" FOREIGN KEY ("actorUserId", "hotelId") REFERENCES "Membership"("userId", "hotelId") ON DELETE RESTRICT ON UPDATE CASCADE;
-- Initial claim is distinct from future handover and reassignment events.
CREATE UNIQUE INDEX "RequestEvent_one_claim" ON "RequestEvent" ("hotelId", "requestId") WHERE "type" = 'CLAIMED';
