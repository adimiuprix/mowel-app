-- 1. Backfill provider records from legacy model.provider values (idempotent)
INSERT INTO "provider" ("name", "displayName", "slug", "isActive", "isAvailable", "createdAt", "updatedAt")
SELECT DISTINCT
    m."provider",
    m."provider",
    LOWER(REGEXP_REPLACE(TRIM(m."provider"), '[^a-zA-Z0-9]+', '-', 'g')),
    true,
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "model" m
WHERE m."provider" IS NOT NULL
  AND TRIM(m."provider") <> ''
ON CONFLICT ("name") DO NOTHING;

-- 2. Link existing models to their providerId
UPDATE "model" m
SET "providerId" = p."id"
FROM "provider" p
WHERE m."providerId" IS NULL
  AND LOWER(p."name") = LOWER(m."provider");

-- 3. Drop legacy index & column
DROP INDEX IF EXISTS "model_provider_idx";
ALTER TABLE "model" DROP COLUMN "provider";

-- 4. Enforce NOT NULL foreign key and index it
ALTER TABLE "model" ALTER COLUMN "providerId" SET NOT NULL;
CREATE INDEX "model_providerId_idx" ON "model"("providerId");

-- 5. Update FK constraint from ON DELETE SET NULL to ON DELETE RESTRICT
ALTER TABLE "model" DROP CONSTRAINT IF EXISTS "model_providerId_fkey";
ALTER TABLE "model"
  ADD CONSTRAINT "model_providerId_fkey"
  FOREIGN KEY ("providerId") REFERENCES "provider"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
