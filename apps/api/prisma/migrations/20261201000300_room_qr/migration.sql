-- CreateTable
CREATE TABLE "RoomQr" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "keyHash" TEXT NOT NULL,
    "encryptedKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "RoomQr_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RoomQr_keyHash_key" ON "RoomQr"("keyHash");

-- CreateIndex
CREATE INDEX "RoomQr_hotelId_roomId_revokedAt_idx" ON "RoomQr"("hotelId", "roomId", "revokedAt");

-- AddForeignKey
ALTER TABLE "RoomQr" ADD CONSTRAINT "RoomQr_hotelId_roomId_fkey" FOREIGN KEY ("hotelId", "roomId") REFERENCES "Room"("hotelId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- One unrevoked card per hotel/room, enforced even during concurrent issuance.
CREATE UNIQUE INDEX "RoomQr_one_active_per_room" ON "RoomQr" ("hotelId", "roomId") WHERE "revokedAt" IS NULL;
