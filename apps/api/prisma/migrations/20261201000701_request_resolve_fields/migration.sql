ALTER TABLE "Request" ADD COLUMN "internalNote" TEXT, ADD COLUMN "resolvedAt" TIMESTAMP(3);
CREATE UNIQUE INDEX "RequestEvent_one_resolution" ON "RequestEvent" ("hotelId", "requestId") WHERE "type" = 'RESOLVED';
