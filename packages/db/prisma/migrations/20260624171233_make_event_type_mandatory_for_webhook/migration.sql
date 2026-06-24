/*
  Warnings:

  - Made the column `eventType` on table `webhook` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "webhook" ALTER COLUMN "eventType" SET NOT NULL;
