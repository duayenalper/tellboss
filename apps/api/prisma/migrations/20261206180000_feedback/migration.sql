CREATE TYPE "FeedbackStatus" AS ENUM ('received', 'notified', 'archived');

CREATE TABLE "FeedbackMessage" (
    "id" TEXT NOT NULL,
    "venueId" TEXT NOT NULL,
    "servicePointId" TEXT,
    "rating" INTEGER,
    "body" TEXT NOT NULL,
    "contactEmail" TEXT,
    "clientIpHash" TEXT,
    "userAgent" TEXT,
    "status" "FeedbackStatus" NOT NULL DEFAULT 'received',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FeedbackMessage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "FeedbackMessage_venueId_createdAt_idx" ON "FeedbackMessage"("venueId", "createdAt");
CREATE INDEX "FeedbackMessage_clientIpHash_createdAt_idx" ON "FeedbackMessage"("clientIpHash", "createdAt");
ALTER TABLE "FeedbackMessage" ADD CONSTRAINT "FeedbackMessage_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
