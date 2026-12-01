ALTER TABLE "Request" ADD COLUMN "updatedAt" TIMESTAMP(3), ADD COLUMN "guestMessage" TEXT;
UPDATE "Request" SET "updatedAt" = "openedAt";
ALTER TABLE "Request" ALTER COLUMN "updatedAt" SET NOT NULL;

CREATE TABLE "RequestTracking" (
    "hotelId" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "keyHash" TEXT NOT NULL,
    "encryptedKey" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    CONSTRAINT "RequestTracking_pkey" PRIMARY KEY ("hotelId", "requestId")
);
CREATE UNIQUE INDEX "RequestTracking_keyHash_key" ON "RequestTracking"("keyHash");
ALTER TABLE "RequestTracking" ADD CONSTRAINT "RequestTracking_hotelId_requestId_fkey" FOREIGN KEY ("hotelId", "requestId") REFERENCES "Request"("hotelId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
