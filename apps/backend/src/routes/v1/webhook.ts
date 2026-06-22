import { prisma } from "@repo/db";
import { Router } from "express";
import { sendSuccess } from "../../lib/api-response";
import { NotFoundError, ValidationError } from "../../lib/errors";
import { authenticate } from "../../middleware/auth";
import {
  createWebhookSchema,
  webhookHeadersSchema,
} from "../../schema/webhook";

const router: Router = Router();
router.post("/", authenticate, async (req, res) => {
  const headerResult = webhookHeadersSchema.safeParse(req.headers);
  if (!headerResult.success)
    throw new ValidationError(headerResult.error.flatten().fieldErrors);

  const bodyResult = createWebhookSchema.safeParse(req.body);
  if (!bodyResult.success)
    throw new ValidationError(bodyResult.error.flatten().fieldErrors);

  const applicationId = headerResult.data["hiraishin-app-id"];
  const eventType = headerResult.data["hiraishin-event-type"];

  const webhook = await prisma.$transaction(async (tsx) => {
    if (eventType) {
      const event = await tsx.eventType.findFirst({
        where: { name: eventType, ownerId: req.userId },
      });
      if (!event) throw new NotFoundError("No such event found.");
    }
    const webhook = await tsx.webhook.create({
      data: {
        payload: req.rawBody!,
        applicationId: applicationId,
        senderId: req.userId!,
        eventType: eventType,
      },
    });
    await tsx.webhookOutbox.create({
      data: {
        topic: "WEBHOOK_DELIVERY",
        webhookId: webhook.id,
      },
    });
    const application = await tsx.application.findFirst({
      where: { id: applicationId },
      select: {
        endpoints: {
          where: eventType
            ? {
                events: {
                  some: {
                    event: { name: eventType, ownerId: req.userId },
                  },
                },
              }
            : undefined,
        },
      },
    });
    if (!application) return;
    const data = application?.endpoints.map((e) => ({
      endpointId: e.id,
      webhookId: webhook.id,
    }));
    await tsx.webhookDelivery.createMany({ data: [...data] });
    return webhook;
  });
  return sendSuccess(res, webhook);
});
export default router;
