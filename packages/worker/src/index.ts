import "./env";
import { prisma } from "@repo/db";
import { Kafka } from "kafkajs";
import { decryptSecret, signWebhook } from "./sign-webhook";

const WEBHOOK_TOPIC = "WEBHOOK_DELIVERY";
const kafka = new Kafka({
  clientId: "hiraishin",
  brokers: [process.env.KAFKA_BROKER!],
});
const consumer = kafka.consumer({ groupId: "hiraishin-1" });
await consumer.connect();
await consumer.subscribe({ topic: WEBHOOK_TOPIC, fromBeginning: true });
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
    const messageId = message.headers?.["messageId"]?.toString();
    const endpoint = await prisma.endpoint.findUnique({
      where: { id: message.key?.toString() },
    });
    if (!endpoint) return;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10_000);
    const headers = signWebhook(
      message.value?.toString()!,
      decryptSecret(endpoint.secret),
      webhookId!,
    );
    try {
      const response = await fetch(endpoint.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
        body: message.value?.toString(),
        signal: controller.signal,
      });
      const body = await response.text();
      const status = response.ok ? "SUCCEEDED" : "FAILED";
      const code = response.status;
      await prisma.$transaction([
        prisma.webhookMessage.update({
          where: { id: messageId },
          data: { status: status === "SUCCEEDED" ? status : "RETRYING" },
        }),
        prisma.deliveryAttempt.create({
          data: {
            code,
            status,
            response: body,
            timestamp: parseInt(headers.webhookTimestamp),
            signature: headers.webhookSignature,
            messageId: messageId!,
          },
        }),
      ]);

      console.log(`Delivered message to => ${endpoint.url} `);
    } catch (error: any) {
      if (error.name === "AbortError") {
        const status = "TIMEOUT";
        const code = null;
        const body = "Request timed out";
        await prisma.$transaction([
          prisma.webhookMessage.update({
            where: { id: messageId },
            data: { status: "RETRYING" },
          }),
          prisma.deliveryAttempt.create({
            data: {
              code,
              status,
              response: body,
              timestamp: parseInt(headers.webhookTimestamp),
              signature: headers.webhookSignature,
              messageId: messageId!,
            },
          }),
        ]);
      }
      const status = "UNREACHABLE";
      const code = null;
      const body = `Network Error - ${error.message}`;
      await prisma.$transaction([
        prisma.webhookMessage.update({
          where: { id: messageId },
          data: { status: "FAILED" },
        }),
        prisma.deliveryAttempt.create({
          data: {
            code,
            status,
            response: body,
            timestamp: parseInt(headers.webhookTimestamp),
            signature: headers.webhookSignature,
            messageId: messageId!,
          },
        }),
      ]);
    } finally {
      clearTimeout(timeoutId);
    }
  },
});
