/*
  Warnings:

  - You are about to drop the `webhook_delivery` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "WebhookMessageStatus" AS ENUM ('PENDING', 'RETRYING', 'SUCCEEDED', 'FAILED', 'CANCELLED');

-- DropForeignKey
ALTER TABLE "delivery_attempt" DROP CONSTRAINT "delivery_attempt_messageId_fkey";

-- DropForeignKey
ALTER TABLE "webhook_delivery" DROP CONSTRAINT "webhook_delivery_endpointId_fkey";

-- DropForeignKey
ALTER TABLE "webhook_delivery" DROP CONSTRAINT "webhook_delivery_webhookId_fkey";

-- DropTable
DROP TABLE "webhook_delivery";

-- DropEnum
DROP TYPE "WebhookDeliveryStatus";

-- CreateTable
CREATE TABLE "webhook_message" (
    "id" TEXT NOT NULL,
    "webhookId" TEXT NOT NULL,
    "endpointId" TEXT NOT NULL,
    "status" "WebhookMessageStatus" NOT NULL DEFAULT 'PENDING',
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "nextRetryAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "webhook_message_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "webhook_message_status_nextRetryAt_idx" ON "webhook_message"("status", "nextRetryAt");

-- CreateIndex
CREATE INDEX "webhook_message_endpointId_idx" ON "webhook_message"("endpointId");

-- CreateIndex
CREATE UNIQUE INDEX "webhook_message_webhookId_endpointId_key" ON "webhook_message"("webhookId", "endpointId");

-- AddForeignKey
ALTER TABLE "webhook_message" ADD CONSTRAINT "webhook_message_webhookId_fkey" FOREIGN KEY ("webhookId") REFERENCES "webhook"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "webhook_message" ADD CONSTRAINT "webhook_message_endpointId_fkey" FOREIGN KEY ("endpointId") REFERENCES "endpoint"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "delivery_attempt" ADD CONSTRAINT "delivery_attempt_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "webhook_message"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
