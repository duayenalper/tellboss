CREATE TABLE "ServiceAgreement" (
 "id" TEXT PRIMARY KEY, "hotelId" TEXT NOT NULL REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 "offerId" TEXT NOT NULL UNIQUE REFERENCES "CommercialOffer"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 "setupAmount" DECIMAL(14,2) NOT NULL, "recurringAmount" DECIMAL(14,2) NOT NULL, currency TEXT NOT NULL,
 "periodLabel" TEXT NOT NULL, "boundBy" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE ("hotelId","id")
);
CREATE TABLE "ServicePeriod" (
 "id" TEXT PRIMARY KEY, "hotelId" TEXT NOT NULL REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 "agreementId" TEXT NOT NULL, "startsAt" TIMESTAMP(3) NOT NULL, "endsAt" TIMESTAMP(3) NOT NULL, "dueAt" TIMESTAMP(3) NOT NULL,
 "setupAmount" DECIMAL(14,2) NOT NULL, "recurringAmount" DECIMAL(14,2) NOT NULL, currency TEXT NOT NULL,
 "activatedAt" TIMESTAMP(3), "cancelRequestedAt" TIMESTAMP(3), "cancelRequestedBy" TEXT, "createdBy" TEXT NOT NULL,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE ("hotelId","startsAt"), UNIQUE ("hotelId","id"),
 FOREIGN KEY ("hotelId","agreementId") REFERENCES "ServiceAgreement"("hotelId","id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CHECK ("startsAt"<"endsAt")
);
CREATE INDEX "ServicePeriod_hotelId_endsAt_idx" ON "ServicePeriod"("hotelId","endsAt");
CREATE TABLE "PaymentConfirmation" (
 "id" TEXT PRIMARY KEY,"hotelId" TEXT NOT NULL,"periodId" TEXT NOT NULL, reference TEXT NOT NULL UNIQUE,
 amount DECIMAL(15,2) NOT NULL,currency TEXT NOT NULL,"receivedAt" TIMESTAMP(3) NOT NULL,"confirmedBy" TEXT NOT NULL,
 "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,state TEXT NOT NULL,"reviewReason" TEXT,
 FOREIGN KEY ("hotelId","periodId") REFERENCES "ServicePeriod"("hotelId","id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CHECK (amount>=0)
);
CREATE UNIQUE INDEX "PaymentConfirmation_one_confirmed_period" ON "PaymentConfirmation"("periodId") WHERE state='CONFIRMED';
