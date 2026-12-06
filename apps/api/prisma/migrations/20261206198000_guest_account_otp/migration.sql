-- CreateTable
CREATE TABLE "GuestAccount" (
    "id" TEXT NOT NULL,
    "venueId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GuestAccount_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GuestOtpChallenge" (
    "id" TEXT NOT NULL,
    "venueId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "consumedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GuestOtpChallenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GuestAccountSession" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "guestAccountId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GuestAccountSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GuestAccount_venueId_idx" ON "GuestAccount"("venueId");

-- CreateIndex
CREATE UNIQUE INDEX "GuestAccount_venueId_email_key" ON "GuestAccount"("venueId", "email");

-- CreateIndex
CREATE INDEX "GuestOtpChallenge_venueId_email_createdAt_idx" ON "GuestOtpChallenge"("venueId", "email", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "GuestAccountSession_tokenHash_key" ON "GuestAccountSession"("tokenHash");

-- CreateIndex
CREATE INDEX "GuestAccountSession_guestAccountId_idx" ON "GuestAccountSession"("guestAccountId");

-- AddForeignKey
ALTER TABLE "GuestAccount" ADD CONSTRAINT "GuestAccount_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GuestOtpChallenge" ADD CONSTRAINT "GuestOtpChallenge_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GuestAccountSession" ADD CONSTRAINT "GuestAccountSession_guestAccountId_fkey" FOREIGN KEY ("guestAccountId") REFERENCES "GuestAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;
