ALTER TABLE "CommercialOffer" ADD COLUMN "targetHotelId" TEXT;
ALTER TABLE "CommercialOffer" ADD CONSTRAINT "CommercialOffer_targetHotelId_fkey" FOREIGN KEY ("targetHotelId") REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "CommercialOffer_targetHotelId_state_idx" ON "CommercialOffer"("targetHotelId", "state");
