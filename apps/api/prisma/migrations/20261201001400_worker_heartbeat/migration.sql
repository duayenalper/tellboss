CREATE TABLE "WorkerHeartbeat" (
  "name" TEXT NOT NULL,
  "release" TEXT NOT NULL,
  "lastSuccessAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "WorkerHeartbeat_pkey" PRIMARY KEY ("name")
);
