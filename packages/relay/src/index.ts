import "./env";
import { prisma } from "@repo/db";
import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "hiraishin",
  brokers: [process.env.KAFKA_BROKER!],
});
const WEBHOOK_TOPIC = "WEBHOOK_DELIVERY";
const producer = kafka.producer();
await producer.connect();

const main = async () => {
  const messages = await prisma.webhookMessage.findMany({
    where: { publishedToKafka: false },
    include: { webhook: true },
  });

  for (const message of messages) {
    try {
      await producer.send({
        topic: WEBHOOK_TOPIC,
        acks: -1,
        messages: [
          {
            key: message.endpointId,
            value: message.webhook.payload,
            headers: {
              eventType: message.webhook.eventType,
              messageId: message.id,
              webhookId: message.webhook.id,
            },
          },
        ],
      });
      await prisma.webhookMessage.update({
        where: { id: message.id },
        data: { publishedToKafka: true },
      });
      console.log(`Published message to Kafka :=> ${message.webhook.payload}`);
    } catch (err) {
      console.error(`Failed to publish message :=> ${message.id}`, err);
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
