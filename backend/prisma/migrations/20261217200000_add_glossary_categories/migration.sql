-- AlterTable
ALTER TABLE "glossary_terms" ADD COLUMN     "category_id" TEXT;

-- CreateTable
CREATE TABLE "glossary_categories" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "glossary_categories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "glossary_categories_name_key" ON "glossary_categories"("name");

-- CreateIndex
CREATE UNIQUE INDEX "glossary_categories_slug_key" ON "glossary_categories"("slug");

-- CreateIndex
CREATE INDEX "glossary_terms_category_id_idx" ON "glossary_terms"("category_id");

-- AddForeignKey
ALTER TABLE "glossary_terms" ADD CONSTRAINT "glossary_terms_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "glossary_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
