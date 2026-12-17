-- CreateEnum
CREATE TYPE "GlossaryTermStatus" AS ENUM ('PENDING', 'APPROVED');

-- AlterTable
ALTER TABLE "glossary_terms" ADD COLUMN     "proposed_by_id" TEXT,
ADD COLUMN     "status" "GlossaryTermStatus" NOT NULL DEFAULT 'APPROVED';

-- CreateIndex
CREATE INDEX "glossary_terms_status_idx" ON "glossary_terms"("status");

-- CreateIndex
CREATE INDEX "glossary_terms_proposed_by_id_idx" ON "glossary_terms"("proposed_by_id");

-- AddForeignKey
ALTER TABLE "glossary_terms" ADD CONSTRAINT "glossary_terms_proposed_by_id_fkey" FOREIGN KEY ("proposed_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
