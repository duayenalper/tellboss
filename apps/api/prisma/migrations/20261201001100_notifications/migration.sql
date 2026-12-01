ALTER TABLE "Hotel" ADD COLUMN "escalationDelayMinutes" INTEGER;
ALTER TABLE "Request" ADD COLUMN "escalationDelayMinutes" INTEGER;
ALTER TABLE "Hotel" ADD CONSTRAINT "Hotel_escalationDelayMinutes_check" CHECK ("escalationDelayMinutes" IS NULL OR "escalationDelayMinutes" BETWEEN 1 AND 525600);
CREATE TYPE "NotificationKind" AS ENUM ('OPENED','ROUTED','REASSIGNED','DISPUTED','CLAIM_LATE','RESOLUTION_LATE');
CREATE TYPE "NotificationState" AS ENUM ('PENDING','DELIVERED','CANCELLED','FAILED');
CREATE TABLE "NotificationJob" (
  "id" TEXT NOT NULL, "hotelId" TEXT NOT NULL, "requestId" TEXT NOT NULL, "sourceEventId" TEXT,
  "dedupeKey" TEXT NOT NULL, "kind" "NotificationKind" NOT NULL, "period" INTEGER, "stage" INTEGER, "thresholdMs" BIGINT,
  "targetDepartmentId" TEXT, "targetUserId" TEXT, "state" "NotificationState" NOT NULL DEFAULT 'PENDING',
  "attempts" INTEGER NOT NULL DEFAULT 0, "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastError" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "deliveredAt" TIMESTAMP(3),
  CONSTRAINT "NotificationJob_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "NotificationJob_sourceEventId_key" ON "NotificationJob"("sourceEventId");
CREATE UNIQUE INDEX "NotificationJob_hotelId_requestId_dedupeKey_key" ON "NotificationJob"("hotelId","requestId","dedupeKey");
CREATE UNIQUE INDEX "NotificationJob_hotelId_id_key" ON "NotificationJob"("hotelId","id");
CREATE INDEX "NotificationJob_state_nextAttemptAt_idx" ON "NotificationJob"("state","nextAttemptAt");
ALTER TABLE "NotificationJob" ADD CONSTRAINT "NotificationJob_hotelId_requestId_fkey" FOREIGN KEY ("hotelId","requestId") REFERENCES "Request"("hotelId","id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "NotificationJob" ADD CONSTRAINT "NotificationJob_sourceEventId_fkey" FOREIGN KEY ("sourceEventId") REFERENCES "RequestEvent"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE TABLE "NotificationInbox" ("id" TEXT NOT NULL, "hotelId" TEXT NOT NULL, "jobId" TEXT NOT NULL, "recipientUserId" TEXT NOT NULL,
  "deliveredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "readAt" TIMESTAMP(3),
  CONSTRAINT "NotificationInbox_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "NotificationInbox_jobId_recipientUserId_key" ON "NotificationInbox"("jobId","recipientUserId");
CREATE INDEX "NotificationInbox_hotelId_recipientUserId_deliveredAt_idx" ON "NotificationInbox"("hotelId","recipientUserId","deliveredAt");
ALTER TABLE "NotificationInbox" ADD CONSTRAINT "NotificationInbox_hotelId_jobId_fkey" FOREIGN KEY ("hotelId","jobId") REFERENCES "NotificationJob"("hotelId","id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "NotificationInbox" ADD CONSTRAINT "NotificationInbox_recipientUserId_hotelId_fkey" FOREIGN KEY ("recipientUserId","hotelId") REFERENCES "Membership"("userId","hotelId") ON DELETE RESTRICT ON UPDATE CASCADE;
