CREATE TYPE "RequestPriority" AS ENUM ('NORMAL', 'HIGH');
ALTER TABLE "Hotel" ADD COLUMN "timeZone" TEXT NOT NULL DEFAULT 'UTC';
ALTER TABLE "Category" ADD COLUMN "priority" "RequestPriority" NOT NULL DEFAULT 'NORMAL';
ALTER TABLE "Request" ADD COLUMN "priority" "RequestPriority", ADD COLUMN "claimTargetMinutes" INTEGER,
  ADD COLUMN "resolutionTargetMinutes" INTEGER, ADD COLUMN "excludeWaiting" BOOLEAN;
CREATE TABLE "CategoryTimingPolicy" (
  "hotelId" TEXT NOT NULL, "categoryId" TEXT NOT NULL, "priority" "RequestPriority" NOT NULL,
  "claimTargetMinutes" INTEGER, "resolutionTargetMinutes" INTEGER, "excludeWaiting" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "CategoryTimingPolicy_pkey" PRIMARY KEY ("hotelId", "categoryId", "priority"),
  CONSTRAINT "CategoryTimingPolicy_category_fkey" FOREIGN KEY ("hotelId","categoryId") REFERENCES "Category"("hotelId","id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "CategoryTimingPolicy_claim_check" CHECK ("claimTargetMinutes" IS NULL OR "claimTargetMinutes" BETWEEN 1 AND 525600),
  CONSTRAINT "CategoryTimingPolicy_resolution_check" CHECK ("resolutionTargetMinutes" IS NULL OR "resolutionTargetMinutes" BETWEEN 1 AND 525600)
);
