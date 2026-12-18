-- Story flow (18.12.2026): one Adoption per real tree, per-tree GPS, dated updates, gifts keep species.
ALTER TABLE "Adoption" ADD COLUMN IF NOT EXISTS "batchRef" TEXT;
ALTER TABLE "Adoption" ADD COLUMN IF NOT EXISTS "batchIndex" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Adoption" ADD COLUMN IF NOT EXISTS "language" TEXT;
ALTER TABLE "Adoption" ADD COLUMN IF NOT EXISTS "species" TEXT;
ALTER TABLE "Adoption" ADD COLUMN IF NOT EXISTS "latitude" DOUBLE PRECISION;
ALTER TABLE "Adoption" ADD COLUMN IF NOT EXISTS "longitude" DOUBLE PRECISION;
ALTER TABLE "Adoption" ADD COLUMN IF NOT EXISTS "giftId" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "Adoption_batchRef_batchIndex_key" ON "Adoption"("batchRef", "batchIndex");

CREATE TABLE IF NOT EXISTS "TreeUpdate" (
  "id" TEXT NOT NULL,
  "adoptionId" TEXT NOT NULL,
  "kind" TEXT NOT NULL DEFAULT 'update',
  "note" TEXT,
  "photoUrl" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "emailedAt" TIMESTAMP(3),
  CONSTRAINT "TreeUpdate_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "TreeUpdate_adoptionId_fkey" FOREIGN KEY ("adoptionId") REFERENCES "Adoption"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "TreeUpdate_adoptionId_createdAt_idx" ON "TreeUpdate"("adoptionId", "createdAt");

ALTER TABLE "Gift" ADD COLUMN IF NOT EXISTS "species" TEXT;
ALTER TABLE "Gift" ADD COLUMN IF NOT EXISTS "quantity" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "Gift" ADD COLUMN IF NOT EXISTS "language" TEXT;
-- Gift.stripeSessionId becomes unique (idempotent webhook retries). Existing duplicates, if any, block this: check first.
CREATE UNIQUE INDEX IF NOT EXISTS "Gift_stripeSessionId_key" ON "Gift"("stripeSessionId");
