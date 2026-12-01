-- AlterTable
ALTER TABLE "Membership" ADD COLUMN     "departmentId" TEXT;

-- AlterTable
ALTER TABLE "StaffInvitation" ADD COLUMN     "departmentId" TEXT;

-- CreateTable
CREATE TABLE "Room" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "codeKey" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Room_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Department" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameKey" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "isReception" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Department_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameKey" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "primaryDepartmentId" TEXT,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Room_hotelId_active_idx" ON "Room"("hotelId", "active");

-- CreateIndex
CREATE UNIQUE INDEX "Room_hotelId_codeKey_key" ON "Room"("hotelId", "codeKey");

-- CreateIndex
CREATE UNIQUE INDEX "Room_hotelId_id_key" ON "Room"("hotelId", "id");

-- CreateIndex
CREATE INDEX "Department_hotelId_active_idx" ON "Department"("hotelId", "active");

-- CreateIndex
CREATE UNIQUE INDEX "Department_hotelId_nameKey_key" ON "Department"("hotelId", "nameKey");

-- CreateIndex
CREATE UNIQUE INDEX "Department_hotelId_id_key" ON "Department"("hotelId", "id");

-- CreateIndex
CREATE INDEX "Category_hotelId_active_idx" ON "Category"("hotelId", "active");

-- CreateIndex
CREATE UNIQUE INDEX "Category_hotelId_nameKey_key" ON "Category"("hotelId", "nameKey");

-- CreateIndex
CREATE UNIQUE INDEX "Category_hotelId_id_key" ON "Category"("hotelId", "id");

-- AddForeignKey
ALTER TABLE "Membership" ADD CONSTRAINT "Membership_hotelId_departmentId_fkey" FOREIGN KEY ("hotelId", "departmentId") REFERENCES "Department"("hotelId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffInvitation" ADD CONSTRAINT "StaffInvitation_hotelId_departmentId_fkey" FOREIGN KEY ("hotelId", "departmentId") REFERENCES "Department"("hotelId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Room" ADD CONSTRAINT "Room_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Department" ADD CONSTRAINT "Department_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_hotelId_primaryDepartmentId_fkey" FOREIGN KEY ("hotelId", "primaryDepartmentId") REFERENCES "Department"("hotelId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Keep canonical uniqueness keys consistent even outside the application.
ALTER TABLE "Room" ADD CONSTRAINT "Room_codeKey_check"
  CHECK ("code" <> '' AND "code" = btrim("code") AND "codeKey" = lower("code"));
ALTER TABLE "Department" ADD CONSTRAINT "Department_nameKey_check"
  CHECK ("name" <> '' AND "name" = btrim("name") AND "nameKey" = lower("name"));
ALTER TABLE "Category" ADD CONSTRAINT "Category_nameKey_check"
  CHECK ("name" <> '' AND "name" = btrim("name") AND "nameKey" = lower("name"));

-- An individual hotel has at most one configured reception fallback.
CREATE UNIQUE INDEX "Department_one_reception_per_hotel" ON "Department" ("hotelId") WHERE "isReception";

-- Preserve legacy department text and link it to a stable, hotel-scoped ID.
INSERT INTO "Department" ("id", "hotelId", "name", "nameKey", "active", "isReception")
SELECT 'dept-' || md5("hotelId" || ':' || lower(btrim("departmentScope"))),
       "hotelId", min(btrim("departmentScope")), lower(btrim("departmentScope")), true, false
FROM (
  SELECT "hotelId", "departmentScope" FROM "Membership" WHERE "role" = 'DEPARTMENT_STAFF'
  UNION ALL
  SELECT "hotelId", "departmentScope" FROM "StaffInvitation" WHERE "role" = 'DEPARTMENT_STAFF'
) AS legacy
WHERE "departmentScope" IS NOT NULL AND btrim("departmentScope") <> ''
GROUP BY "hotelId", lower(btrim("departmentScope"));

UPDATE "Membership" AS m SET "departmentId" = d."id"
FROM "Department" AS d
WHERE m."hotelId" = d."hotelId" AND m."role" = 'DEPARTMENT_STAFF'
  AND lower(btrim(m."departmentScope")) = d."nameKey";

UPDATE "StaffInvitation" AS i SET "departmentId" = d."id"
FROM "Department" AS d
WHERE i."hotelId" = d."hotelId" AND i."role" = 'DEPARTMENT_STAFF'
  AND lower(btrim(i."departmentScope")) = d."nameKey";
