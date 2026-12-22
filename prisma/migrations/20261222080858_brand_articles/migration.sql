-- CreateEnum
CREATE TYPE "ArticleStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateTable
CREATE TABLE "BrandArticle" (
    "id" UUID NOT NULL,
    "brandId" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT,
    "coverUrl" TEXT,
    "body" TEXT NOT NULL DEFAULT '',
    "status" "ArticleStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "createdById" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "BrandArticle_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BrandArticle_brandId_status_publishedAt_idx" ON "BrandArticle"("brandId", "status", "publishedAt");

-- CreateIndex
CREATE UNIQUE INDEX "BrandArticle_brandId_slug_key" ON "BrandArticle"("brandId", "slug");

-- AddForeignKey
ALTER TABLE "BrandArticle" ADD CONSTRAINT "BrandArticle_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
