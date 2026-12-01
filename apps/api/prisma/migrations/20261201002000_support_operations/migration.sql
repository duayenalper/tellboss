CREATE TABLE "SupportPolicy" (
 "hotelId" TEXT PRIMARY KEY REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 owner TEXT,scope TEXT,channel TEXT,hours TEXT,priorities TEXT,approved BOOLEAN NOT NULL DEFAULT false,"updatedBy" TEXT NOT NULL,"updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE TABLE "SupportCase" (
 id TEXT PRIMARY KEY,"hotelId" TEXT NOT NULL REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 "openingKey" TEXT NOT NULL,"openingHash" TEXT NOT NULL,kind TEXT NOT NULL,impact TEXT NOT NULL,priority TEXT NOT NULL,owner TEXT,
 state TEXT NOT NULL DEFAULT 'OPEN',version INTEGER NOT NULL DEFAULT 0,classification TEXT,"createdBy" TEXT NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE ("hotelId","openingKey"),UNIQUE ("hotelId",id)
);
CREATE TABLE "SupportEvent" (
 id TEXT PRIMARY KEY,"hotelId" TEXT NOT NULL,"caseId" TEXT NOT NULL,"operationKey" TEXT NOT NULL,"payloadHash" TEXT NOT NULL,
 kind TEXT NOT NULL,"actorUserId" TEXT NOT NULL,"actorKind" TEXT NOT NULL,summary TEXT NOT NULL,"internalNote" TEXT,version INTEGER NOT NULL,"occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY ("hotelId","caseId") REFERENCES "SupportCase"("hotelId",id) ON DELETE RESTRICT ON UPDATE CASCADE,
 UNIQUE ("caseId","operationKey"),UNIQUE ("caseId",version)
);
CREATE TABLE "SupportDevelopment" (
 id TEXT PRIMARY KEY,"hotelId" TEXT NOT NULL,"caseId" TEXT NOT NULL UNIQUE,reason TEXT NOT NULL,"createdBy" TEXT NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY ("hotelId","caseId") REFERENCES "SupportCase"("hotelId",id) ON DELETE RESTRICT ON UPDATE CASCADE,
 UNIQUE ("hotelId","caseId")
);
