ALTER TABLE "Hotel" ADD COLUMN "primaryContactUserId" TEXT, ADD COLUMN "backupContactUserId" TEXT, ADD COLUMN "contactsUpdatedAt" TIMESTAMP(3);
CREATE TABLE "PilotScopeVersion" (
  "hotelId" TEXT NOT NULL, "version" INTEGER NOT NULL, "scope" JSONB NOT NULL,
  "createdBy" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "approvedBy" TEXT, "approvedByName" TEXT, "approvedAt" TIMESTAMP(3),
  CONSTRAINT "PilotScopeVersion_pkey" PRIMARY KEY ("hotelId","version"),
  CONSTRAINT "PilotScopeVersion_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
