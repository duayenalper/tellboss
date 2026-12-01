ALTER TYPE "RequestEventType" ADD VALUE 'RECLAIMED';
ALTER TYPE "RequestEventType" ADD VALUE 'ROUTED';
ALTER TYPE "RequestEventType" ADD VALUE 'REASSIGNED';
ALTER TABLE "Request" ADD COLUMN "version" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "RequestEvent" ADD COLUMN "operationKey" TEXT, ADD COLUMN "decisionVersion" INTEGER, ADD COLUMN "reason" TEXT,
  ADD COLUMN "fromDepartmentId" TEXT, ADD COLUMN "toDepartmentId" TEXT,
  ADD COLUMN "fromDepartmentName" TEXT, ADD COLUMN "toDepartmentName" TEXT,
  ADD COLUMN "fromResponsibleUserId" TEXT, ADD COLUMN "toResponsibleUserId" TEXT,
  ADD COLUMN "fromResponsibleName" TEXT, ADD COLUMN "toResponsibleName" TEXT;
CREATE UNIQUE INDEX "RequestEvent_hotelId_requestId_operationKey_key" ON "RequestEvent"("hotelId", "requestId", "operationKey");
