-- CreateEnum
CREATE TYPE "RequestStatus" AS ENUM ('OPEN');

-- CreateEnum
CREATE TYPE "RequestChannel" AS ENUM ('QR');

-- CreateEnum
CREATE TYPE "RequestLanguage" AS ENUM ('TR', 'EN');

-- CreateEnum
CREATE TYPE "RequestEventType" AS ENUM ('OPENED');

-- CreateTable
CREATE TABLE "Request" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "targetDepartmentId" TEXT NOT NULL,
    "requestKeyHash" TEXT NOT NULL,
    "channel" "RequestChannel" NOT NULL DEFAULT 'QR',
    "language" "RequestLanguage" NOT NULL,
    "note" TEXT,
    "status" "RequestStatus" NOT NULL DEFAULT 'OPEN',
    "openedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Request_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RequestEvent" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "type" "RequestEventType" NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RequestEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Request_hotelId_targetDepartmentId_status_openedAt_idx" ON "Request"("hotelId", "targetDepartmentId", "status", "openedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Request_hotelId_id_key" ON "Request"("hotelId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Request_hotelId_roomId_requestKeyHash_key" ON "Request"("hotelId", "roomId", "requestKeyHash");

-- CreateIndex
CREATE INDEX "RequestEvent_hotelId_requestId_occurredAt_idx" ON "RequestEvent"("hotelId", "requestId", "occurredAt");

-- AddForeignKey
ALTER TABLE "Request" ADD CONSTRAINT "Request_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Request" ADD CONSTRAINT "Request_hotelId_roomId_fkey" FOREIGN KEY ("hotelId", "roomId") REFERENCES "Room"("hotelId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Request" ADD CONSTRAINT "Request_hotelId_categoryId_fkey" FOREIGN KEY ("hotelId", "categoryId") REFERENCES "Category"("hotelId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Request" ADD CONSTRAINT "Request_hotelId_targetDepartmentId_fkey" FOREIGN KEY ("hotelId", "targetDepartmentId") REFERENCES "Department"("hotelId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RequestEvent" ADD CONSTRAINT "RequestEvent_hotelId_requestId_fkey" FOREIGN KEY ("hotelId", "requestId") REFERENCES "Request"("hotelId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Future event types may recur; only the opening event is unique.
CREATE UNIQUE INDEX "RequestEvent_one_opening" ON "RequestEvent" ("hotelId", "requestId") WHERE "type" = 'OPENED';

ALTER TABLE "Request" ADD CONSTRAINT "Request_note_length_check" CHECK ("note" IS NULL OR char_length("note") <= 500);
