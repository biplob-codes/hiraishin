import "./env"; // ← must be first import
import { prisma } from "@repo/db";
import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "hiraishin",
  brokers: [process.env.KAFKA_BROKER!],
});

const producer = kafka.producer();
await producer.connect();

const main = async () => {
  const webhooks = await prisma.webhookOutbox.findMany({
    where: {
      status: "PENDING",
      retryCount: { lt: 5 },
    },
    include: {
      webhook: {
        select: {
          id: true,
          applicationId: true,
          payload: true,
          eventType: true,
          senderId: true,
        },
      },
    },
  });
  if (webhooks.length === 0) return false;

  for (const wh of webhooks) {
    try {
      await producer.send({
        topic: wh.topic,

        messages: [
          {
            key: wh.webhook.applicationId,
            value: JSON.stringify(wh.webhook.payload),
            headers: {
              eventType: wh.webhook.eventType ? wh.webhook.eventType : "",
              sender: wh.webhook.senderId,
              webhookId: wh.webhook.id,
            },
          },
        ],
      });

      await prisma.webhookOutbox.update({
        where: { id: wh.id },
        data: { status: "SUCCESS" },
      });
      console.log("sent webhook", wh.webhook.payload);
    } catch (err) {
      console.error(`Failed to publish webhook ${wh.id}`, err);

      // await prisma.webhookOutbox.update({
      //   where: { id: wh.id },
      //   data: {
      //     retryCount: { increment: 1 },
      //     lastAttemptedAt: new Date(),
      //     status: wh.retryCount + 1 >= 5 ? "FAILED" : "PENDING"
      //   }
      // })
    }
  }
  return true;
};

const MIN_INTERVAL_MS = 200; // poll fast when busy
const MAX_INTERVAL_MS = 5000; // back off to this when idle

let currentInterval = MIN_INTERVAL_MS;

while (true) {
  const hadWork = await main(); // make main() return true/false

  if (hadWork) {
    currentInterval = MIN_INTERVAL_MS; // reset — there might be more queued
  } else {
    currentInterval = Math.min(currentInterval * 2, MAX_INTERVAL_MS); // back off
  }

  await sleep(currentInterval);
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
