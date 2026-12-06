-- CreateTable
CREATE TABLE "PlanChangeLog" (
    "id" TEXT NOT NULL,
    "venueId" TEXT NOT NULL,
    "fromPlan" "PlanId",
    "toPlan" "PlanId" NOT NULL,
    "reason" TEXT NOT NULL,
    "actorStaffUserId" TEXT NOT NULL,
    "revision" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PlanChangeLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PlanChangeLog_venueId_createdAt_idx" ON "PlanChangeLog"("venueId", "createdAt");

-- CreateIndex
CREATE INDEX "PlanChangeLog_actorStaffUserId_idx" ON "PlanChangeLog"("actorStaffUserId");

-- AddForeignKey
ALTER TABLE "PlanChangeLog" ADD CONSTRAINT "PlanChangeLog_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE CASCADE ON UPDATE CASCADE;
