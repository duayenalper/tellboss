ALTER TYPE "RequestChannel" ADD VALUE 'PHONE';
ALTER TYPE "RequestChannel" ADD VALUE 'IN_PERSON';
ALTER TABLE "Request" ADD COLUMN "openedByUserId" TEXT;
ALTER TABLE "Request" ADD CONSTRAINT "Request_openedByUserId_hotelId_fkey" FOREIGN KEY ("openedByUserId","hotelId") REFERENCES "Membership"("userId","hotelId") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "Request_hotelId_openedByUserId_requestKeyHash_key" ON "Request"("hotelId","openedByUserId","requestKeyHash");
