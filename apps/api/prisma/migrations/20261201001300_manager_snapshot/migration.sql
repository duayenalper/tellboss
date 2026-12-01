CREATE TABLE "ManagerSnapshot" (
  "id" TEXT NOT NULL, "hotelId" TEXT NOT NULL, "userId" TEXT NOT NULL,
  "evaluatedAt" TIMESTAMP(3) NOT NULL, "expiresAt" TIMESTAMP(3) NOT NULL,
  "day" TEXT NOT NULL, "timeZone" TEXT NOT NULL, "groups" JSONB NOT NULL,
  CONSTRAINT "ManagerSnapshot_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ManagerSnapshot_hotelId_userId_expiresAt_idx" ON "ManagerSnapshot"("hotelId","userId","expiresAt");
ALTER TABLE "ManagerSnapshot" ADD CONSTRAINT "ManagerSnapshot_userId_hotelId_fkey" FOREIGN KEY ("userId","hotelId") REFERENCES "Membership"("userId","hotelId") ON DELETE RESTRICT ON UPDATE CASCADE;
