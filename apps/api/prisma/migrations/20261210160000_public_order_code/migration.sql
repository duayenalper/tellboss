-- Database-generated, immutable order reference. Existing orders receive their own
-- unique reference without changing their IDs, status, lines or relationships.
BEGIN;
CREATE SEQUENCE "venue_order_public_code_seq" AS BIGINT START WITH 1000;
ALTER TABLE "VenueOrder" ADD COLUMN "publicOrderCode" TEXT NOT NULL
  DEFAULT ('TB-'::text || nextval('venue_order_public_code_seq'::regclass)::text);
ALTER SEQUENCE "venue_order_public_code_seq" OWNED BY "VenueOrder"."publicOrderCode";
CREATE UNIQUE INDEX "VenueOrder_venueId_publicOrderCode_key" ON "VenueOrder"("venueId", "publicOrderCode");
COMMIT;
