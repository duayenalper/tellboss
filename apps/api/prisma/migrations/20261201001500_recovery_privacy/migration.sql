CREATE TABLE "RecoveryFence" ("id" INTEGER PRIMARY KEY,"restoredAt" TIMESTAMP(3) NOT NULL);
CREATE TABLE "PrivacyDeletion" ("id" TEXT PRIMARY KEY,"hotelId" TEXT NOT NULL,"requestId" TEXT NOT NULL,"requestedBy" TEXT NOT NULL,"requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"completedAt" TIMESTAMP(3));
CREATE UNIQUE INDEX "PrivacyDeletion_hotelId_requestId_key" ON "PrivacyDeletion"("hotelId","requestId");
