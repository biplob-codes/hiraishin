import "./env";
import { prisma } from "@repo/db";
import { Kafka } from "kafkajs";
import { decryptSecret, signWebhook } from "./sign-webhook";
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
      eventType: message.headers?.["eventType"]?.toString(),
      webhookId: message.headers?.["webhookId"]?.toString(),
    });
    const eventType = message.headers?.["eventType"]?.toString();
    const webhookId = message.headers?.["webhookId"]?.toString();
    const senderId = message.headers?.["sender"]?.toString();

    const application = await prisma.application.findFirst({
      where: { id: message.key?.toString() },
      select: {
        endpoints: {
          where: eventType
            ? {
                events: {
                  some: { event: { name: eventType, ownerId: senderId } },
                },
              }
            : undefined,
        },
      },
    });

    const endpoints = application?.endpoints;
    if (!endpoints) return;

    for (let e of endpoints) {
      const response = await fetch(e.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...signWebhook(
            message.value?.toString()!,
            decryptSecret(e.secret),
            webhookId!,
          ),
        },
        body: message.value?.toString(),
      });

      if (!response.ok) {
        const body = await response.text();
        prisma.webhookDelivery.update({
          where: {
            webhookId_endpointId: { endpointId: e.id, webhookId: webhookId! },
          },
          data: { status: "RETRYING", retryCount: { increment: 1 } },
        });
        console.log(
          `HTTP Error => status: ${response.status} ${response.statusText}`,
          {
            url: e.url,
            body,
            headers: Object.fromEntries(response.headers.entries()),
          },
        );
      } else {
        await prisma.webhookDelivery.update({
          where: {
            webhookId_endpointId: { endpointId: e.id, webhookId: webhookId! },
          },
          data: { status: "SUCCESS" },
        });
        console.log(`Delivered to => `, e.url);
      }
    }
  },
});
