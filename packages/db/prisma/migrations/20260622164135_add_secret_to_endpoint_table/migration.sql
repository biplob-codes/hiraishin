/*
  Warnings:

  - Added the required column `secret` to the `endpoint` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "endpoint" ADD COLUMN     "secret" TEXT NOT NULL;
