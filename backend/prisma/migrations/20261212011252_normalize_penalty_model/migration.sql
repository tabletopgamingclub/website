-- Renombrar la tabla y las columnas para preservar los datos existentes.
ALTER TABLE "Penalty" RENAME TO "penalties";

ALTER TABLE "penalties" RENAME COLUMN "userId" TO "user_id";
ALTER TABLE "penalties" RENAME COLUMN "appliedById" TO "applied_by_id";
ALTER TABLE "penalties" RENAME COLUMN "startsAt" TO "starts_at";
ALTER TABLE "penalties" RENAME COLUMN "endsAt" TO "ends_at";
ALTER TABLE "penalties" RENAME COLUMN "revokedAt" TO "revoked_at";
ALTER TABLE "penalties" RENAME COLUMN "createdAt" TO "created_at";

ALTER TABLE "penalties" RENAME CONSTRAINT "Penalty_pkey" TO "penalties_pkey";

-- Reemplazar el índice anterior por el índice parcial de sanciones activas.
DROP INDEX "Penalty_userId_idx";

CREATE INDEX "penalties_user_id_ends_at_idx" ON "penalties"("user_id", "ends_at") WHERE ("revoked_at" IS NULL);

-- Claves foráneas con restricción de borrado.
ALTER TABLE "penalties" ADD CONSTRAINT "penalties_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "penalties" ADD CONSTRAINT "penalties_applied_by_id_fkey" FOREIGN KEY ("applied_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
