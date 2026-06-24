-- CreateEnum
CREATE TYPE "DeliveryAttemptStatus" AS ENUM ('SUCCEEDED', 'FAILED', 'UNREACHABLE', 'TIMEOUT');

-- CreateTable
CREATE TABLE "delivery_attempt" (
    "id" TEXT NOT NULL,
    "messageId" TEXT NOT NULL,
    "status" "DeliveryAttemptStatus" NOT NULL,
    "code" INTEGER,
    "response" TEXT,
    "timestamp" BIGINT NOT NULL,
    "signature" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "delivery_attempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "delivery_attempt_messageId_idx" ON "delivery_attempt"("messageId");

-- AddForeignKey
ALTER TABLE "delivery_attempt" ADD CONSTRAINT "delivery_attempt_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "webhook_delivery"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
