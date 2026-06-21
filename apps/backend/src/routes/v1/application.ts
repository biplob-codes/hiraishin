import { Router } from "express";
import { createApplicationSchema } from "../../schema/application";
import { authenticate } from "../../middleware/auth";
import { prisma } from "@repo/db";
import { createEndpointSchema } from "../../schema/endpoint";
import {
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "../../lib/errors";
import { sendSuccess } from "../../lib/api-response";
const router: Router = Router();
router.post("/", authenticate, async (req, res) => {
  const result = createApplicationSchema.safeParse(req.body);
  if (!result.success)
    throw new ValidationError(result.error.flatten().fieldErrors);

  const app = await prisma.application.create({
    data: {
      name: result.data.name,
      ownerId: req.userId!,
    },
  });
  sendSuccess(res, app);
});
router.post("/:appId/endpoints", authenticate, async (req, res) => {
  const appId = req.params["appId"] as string;

  const application = await prisma.application.findUnique({
    where: { id: appId },
  });

  if (!application) throw new NotFoundError("Application not found");
  if (application.ownerId !== req.userId) throw new ForbiddenError();
  const result = createEndpointSchema.safeParse(req.body);
  if (!result.success)
    throw new ValidationError(result.error.flatten().fieldErrors);

  const endpoint = await prisma.endpoint.create({
    data: {
      url: result.data.url,
      description: result.data.description,
      applicationId: appId,
    },
  });

  sendSuccess(res, endpoint);
});
export default router;
