-- CreateTable
CREATE TABLE "activity_glossary_terms" (
    "activity_id" TEXT NOT NULL,
    "term_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "activity_glossary_terms_pkey" PRIMARY KEY ("activity_id","term_id")
);

-- CreateIndex
CREATE INDEX "activity_glossary_terms_term_id_idx" ON "activity_glossary_terms"("term_id");

-- AddForeignKey
ALTER TABLE "activity_glossary_terms" ADD CONSTRAINT "activity_glossary_terms_activity_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "activities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "activity_glossary_terms" ADD CONSTRAINT "activity_glossary_terms_term_id_fkey" FOREIGN KEY ("term_id") REFERENCES "glossary_terms"("id") ON DELETE CASCADE ON UPDATE CASCADE;
