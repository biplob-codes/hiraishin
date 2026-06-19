import "./env";
import { prisma } from "@repo/db";
import { Kafka } from "kafkajs";
const kafka = new Kafka({
  clientId: "hiraishin",
  brokers: [process.env.KAFKA_BROKER!],
});
const consumer = kafka.consumer({ groupId: "hiraishin-1" });
await consumer.connect();
await consumer.subscribe({ topic: "WEBHOOK_DELIVERY", fromBeginning: true });
await consumer.run({
  eachMessage: async ({ topic, partition, message, heartbeat, pause }) => {
    console.log("received==>>", {
      key: message.key?.toString(),
      value: message.value?.toString(),
    });
    const endpoints = (
      await prisma.application.findFirst({
        where: { id: message.key?.toString() },
        select: {
          endpoints: true,
        },
      })
    )?.endpoints;

    if (!endpoints) return;
    for (let e of endpoints) {
      const response = await fetch(e.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: message.value?.toString(),
      });

      if (!response.ok) {
        const body = await response.text(); // read the actual error response
        console.log(
          `HTTP Error => status: ${response.status} ${response.statusText}`,
          {
            url: e.url,
            body,
            headers: Object.fromEntries(response.headers.entries()), // headers as a plain object
          },
        );
      } else {
        console.log(`Delivered to => `, e.url);
      }
    }
  },
});
