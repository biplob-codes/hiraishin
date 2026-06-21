import { Router } from "express";
import { ValidationError } from "../../lib/errors";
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
    return webhook;
  });
  return sendSuccess(res, webhook);
});
export default router;
