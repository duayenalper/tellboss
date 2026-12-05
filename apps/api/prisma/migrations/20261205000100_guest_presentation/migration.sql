ALTER TABLE "Hotel" ADD COLUMN "guestLanguage" TEXT NOT NULL DEFAULT 'tr', ADD COLUMN "receptionInstruction" TEXT;
ALTER TABLE "Hotel" ADD CONSTRAINT "Hotel_guestLanguage_check" CHECK ("guestLanguage" IN ('tr', 'en'));
