import { prisma } from "@repo/db";
import { Router } from "express";
import { sendSuccess } from "../../lib/api-response";
import { ConflictError, ValidationError } from "../../lib/errors";
import { authenticate } from "../../middleware/auth";
import { createEventTypeSchema } from "../../schema/event-type";

const router: Router = Router();
router.post("/", authenticate, async (req, res) => {
  const result = createEventTypeSchema.safeParse(req.body);
  if (!result.success)
    throw new ValidationError(result.error.flatten().fieldErrors);

  const existing = await prisma.eventType.findFirst({
    where: { ownerId: req.userId, name: result.data.name },
  });
  if (existing)
    throw new ConflictError("Event type with this name already exists");

  const eventType = await prisma.eventType.create({
    data: {
      name: result.data.name,
      description: result.data.description,
      ownerId: req.userId!,
    },
  });

  sendSuccess(res, eventType);
});

export default router;
