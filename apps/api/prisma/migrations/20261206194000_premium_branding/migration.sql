-- AlterTable
ALTER TABLE "Venue" ADD COLUMN "brandTagline" TEXT;
ALTER TABLE "Venue" ADD COLUMN "brandAccent" TEXT;
ALTER TABLE "Venue" ADD COLUMN "brandLogoUrl" TEXT;

-- AlterTable
ALTER TABLE "ServicePoint" ADD COLUMN "guestLabel" TEXT;

-- CreateTable
CREATE TABLE "VenueSeason" (
    "id" TEXT NOT NULL,
    "venueId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VenueSeason_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "VenueSeason_venueId_key" ON "VenueSeason"("venueId");

-- AddForeignKey
ALTER TABLE "VenueSeason" ADD CONSTRAINT "VenueSeason_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE CASCADE ON UPDATE CASCADE;
