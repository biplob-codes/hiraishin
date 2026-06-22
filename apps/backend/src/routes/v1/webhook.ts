import { Router } from "express";
import { NotFoundError, ValidationError } from "../../lib/errors";
import { authenticate } from "../../middleware/auth";
import { createWebhookSchema } from "../../schema/webhook";
import { Prisma, prisma } from "@repo/db";
import { sendSuccess } from "../../lib/api-response";

const router: Router = Router();
router.post("/", authenticate, async (req, res) => {
  const result = createWebhookSchema.safeParse(req.body);
  if (!result.success)
    throw new ValidationError(result.error.flatten().fieldErrors);

  const webhook = await prisma.$transaction(async (tsx) => {
    if (result.data.eventType) {
      const event = await tsx.eventType.findFirst({
        where: { name: result.data.eventType, ownerId: req.userId },
      });
      if (!event) throw new NotFoundError("No such event found.");
    }
    const webhook = await tsx.webhook.create({
      data: {
        payload: result.data.payload as Prisma.InputJsonValue,
        applicationId: result.data.applicationId,
        senderId: req.userId!,
        eventType: result.data.eventType,
      },
    });
    await tsx.webhookOutbox.create({
      data: {
        topic: "WEBHOOK_DELIVERY",
        webhookId: webhook.id,
      },
    });
    const application = await tsx.application.findFirst({
      where: { id: result.data.applicationId },
      select: {
        endpoints: {
          where: result.data.eventType
            ? {
                events: {
                  some: {
                    event: { name: result.data.eventType, ownerId: req.userId },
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
