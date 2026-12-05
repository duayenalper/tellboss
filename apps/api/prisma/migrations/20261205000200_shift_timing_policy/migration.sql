ALTER TABLE "Hotel" ADD COLUMN "timeZoneEffectiveAt" TIMESTAMP(3), ADD COLUMN "shiftSchedule" JSONB, ADD COLUMN "shiftEffectiveAt" TIMESTAMP(3);
ALTER TABLE "Category" ADD COLUMN "priorityEffectiveAt" TIMESTAMP(3);
ALTER TABLE "CategoryTimingPolicy" ADD COLUMN "effectiveAt" TIMESTAMP(3);
