/*
  Warnings:

  - You are about to drop the `webhook_outbox` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "webhook_outbox" DROP CONSTRAINT "webhook_outbox_webhookId_fkey";

-- AlterTable
ALTER TABLE "webhook_message" ADD COLUMN     "publishedToKafka" BOOLEAN NOT NULL DEFAULT false;

-- DropTable
DROP TABLE "webhook_outbox";

-- DropEnum
DROP TYPE "WebhookOutboxStatus";

-- DropEnum
DROP TYPE "WebhookTopic";
