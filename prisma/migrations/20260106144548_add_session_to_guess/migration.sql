/*
  Warnings:

  - A unique constraint covering the columns `[sessionId]` on the table `Guess` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Guess" ADD COLUMN "sessionId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Guess_sessionId_key" ON "Guess"("sessionId");
