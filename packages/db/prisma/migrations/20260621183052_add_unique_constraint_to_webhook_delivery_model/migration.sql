/*
  Warnings:

  - A unique constraint covering the columns `[webhookId,endpointId]` on the table `webhook_delivery` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "webhook_delivery_webhookId_endpointId_key" ON "webhook_delivery"("webhookId", "endpointId");
