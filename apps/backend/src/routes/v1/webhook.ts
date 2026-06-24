import { prisma } from "@repo/db";
import { Router } from "express";
import { sendSuccess } from "../../lib/api-response";
import { NotFoundError, ValidationError } from "../../lib/errors";
import { authenticate } from "../../middleware/auth";
import { createWebhookSchema } from "../../schema/webhook";

const router: Router = Router();

router.post("/", authenticate, async (req, res) => {
  const result = createWebhookSchema.safeParse(req.body);
  if (!result.success)
    throw new ValidationError(result.error.flatten().fieldErrors);

  const { eventType, applicationId } = result.data;

  const event = await prisma.eventType.findFirst({
    where: { name: eventType, ownerId: req.userId },
  });

  if (!event) throw new NotFoundError("No such event found.");

  const webhook = await prisma.$transaction(async (tsx) => {
    const webhook = await tsx.webhook.create({
      data: {
        payload: req.rawBody!,
        applicationId: applicationId,
        senderId: req.userId!,
        eventType: eventType,
      },
    });

    const endpoints = await tsx.endpoint.findMany({
      where: {
        applicationId,
        events: {
          some: {
            eventId: event.id,
          },
        },
      },
      select: { id: true },
    });
    const data = endpoints.map((e) => ({
      webhookId: webhook.id,
      endpointId: e.id,
    }));
    await tsx.webhookMessage.createMany({ data });
    return webhook;
  });
  return sendSuccess(res, webhook);
});
export default router;
