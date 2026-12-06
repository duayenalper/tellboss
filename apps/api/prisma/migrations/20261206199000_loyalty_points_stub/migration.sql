-- AlterTable
ALTER TABLE "GuestAccount" ADD COLUMN "stampsBalance" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "GuestAccount" ADD COLUMN "pointsBalance" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "VenueOrder" ADD COLUMN "guestAccountId" TEXT;

-- CreateTable
CREATE TABLE "GuestLoyaltyLedger" (
    "id" TEXT NOT NULL,
    "guestAccountId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "stampsDelta" INTEGER NOT NULL DEFAULT 0,
    "pointsDelta" INTEGER NOT NULL DEFAULT 0,
    "aggregateType" TEXT,
    "aggregateId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GuestLoyaltyLedger_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GuestLoyaltyLedger_guestAccountId_createdAt_idx" ON "GuestLoyaltyLedger"("guestAccountId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "GuestLoyaltyLedger_guestAccountId_reason_aggregateId_key" ON "GuestLoyaltyLedger"("guestAccountId", "reason", "aggregateId");

-- CreateIndex
CREATE INDEX "VenueOrder_guestAccountId_idx" ON "VenueOrder"("guestAccountId");

-- AddForeignKey
ALTER TABLE "GuestLoyaltyLedger" ADD CONSTRAINT "GuestLoyaltyLedger_guestAccountId_fkey" FOREIGN KEY ("guestAccountId") REFERENCES "GuestAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VenueOrder" ADD CONSTRAINT "VenueOrder_guestAccountId_fkey" FOREIGN KEY ("guestAccountId") REFERENCES "GuestAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;
