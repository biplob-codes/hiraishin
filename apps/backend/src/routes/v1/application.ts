import { Router } from "express";
import { createApplicationSchema } from "../../schema/application";
import { authenticate } from "../../middleware/auth";
import { prisma } from "@repo/db";
import {
  createEndpointSchema,
  updateEndpointDescriptionSchema,
  updateEndpointEventsSchema,
  updateEndpointUrlSchema,
} from "../../schema/endpoint";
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

  const { url, description, eventTypeIds } = result.data;

  // If event IDs were sent, verify they exist AND belong to this user.
  // Without this check, a user could subscribe their endpoint to
  // another user's event types just by guessing/sending IDs.
  if (eventTypeIds.length > 0) {
    const validEvents = await prisma.eventType.findMany({
      where: {
        id: { in: eventTypeIds },
        ownerId: req.userId,
      },
      select: { id: true },
    });

    if (validEvents.length !== eventTypeIds.length) {
      throw new ValidationError({
        eventTypeIds: ["One or more selected events are invalid"],
      });
    }
  }

  const endpoint = await prisma.endpoint.create({
    data: {
      url,
      description,
      applicationId: appId,
      ...(eventTypeIds.length > 0 && {
        events: {
          create: eventTypeIds.map((eventId) => ({ eventId })),
        },
      }),
    },
  });

  sendSuccess(res, endpoint);
});

router.patch(
  "/:appId/endpoints/:endpointId/url",
  authenticate,
  async (req, res) => {
    const appId = req.params["appId"] as string;
    const endpointId = req.params["endpointId"] as string;

    const endpoint = await prisma.endpoint.findUnique({
      where: { id: endpointId, applicationId: appId },
      select: { id: true, application: { select: { ownerId: true } } },
    });
    if (!endpoint) throw new NotFoundError("Endpoint not found");
    if (endpoint.application.ownerId !== req.userId) throw new ForbiddenError();

    const result = updateEndpointUrlSchema.safeParse(req.body);
    if (!result.success)
      throw new ValidationError(result.error.flatten().fieldErrors);

    const updated = await prisma.endpoint.update({
      where: { id: endpointId },
      data: { url: result.data.url },
    });

    sendSuccess(res, updated);
  },
);

router.patch(
  "/:appId/endpoints/:endpointId/description",
  authenticate,
  async (req, res) => {
    const appId = req.params["appId"] as string;
    const endpointId = req.params["endpointId"] as string;

    const endpoint = await prisma.endpoint.findUnique({
      where: { id: endpointId, applicationId: appId },
      select: { id: true, application: { select: { ownerId: true } } },
    });

    if (!endpoint) throw new NotFoundError("Endpoint not found");
    if (endpoint.application.ownerId !== req.userId) throw new ForbiddenError();

    const result = updateEndpointDescriptionSchema.safeParse(req.body);
    if (!result.success)
      throw new ValidationError(result.error.flatten().fieldErrors);

    const updated = await prisma.endpoint.update({
      where: { id: endpointId },
      data: { description: result.data.description ?? null },
    });

    sendSuccess(res, updated);
  },
);

router.patch(
  "/:appId/endpoints/:endpointId/events",
  authenticate,
  async (req, res) => {
    const appId = req.params["appId"] as string;
    const endpointId = req.params["endpointId"] as string;
    const endpoint = await prisma.endpoint.findUnique({
      where: { id: endpointId, applicationId: appId },
      select: { id: true, application: { select: { ownerId: true } } },
    });

    if (!endpoint) throw new NotFoundError("Endpoint not found");
    if (endpoint.application.ownerId !== req.userId) throw new ForbiddenError();

    const result = updateEndpointEventsSchema.safeParse(req.body);
    if (!result.success)
      throw new ValidationError(result.error.flatten().fieldErrors);

    const { eventTypeIds } = result.data;

    if (eventTypeIds.length > 0) {
      const validEvents = await prisma.eventType.findMany({
        where: { id: { in: eventTypeIds }, ownerId: req.userId },
        select: { id: true },
      });
      if (validEvents.length !== eventTypeIds.length) {
        throw new ValidationError({
          eventTypeIds: ["One or more selected events are invalid"],
        });
      }
    }

    await prisma.$transaction([
      prisma.endpointEvent.deleteMany({ where: { endpointId } }),
      ...(eventTypeIds.length > 0
        ? [
            prisma.endpointEvent.createMany({
              data: eventTypeIds.map((eventId) => ({
                endpointId,
                eventId,
              })),
            }),
          ]
        : []),
    ]);

    const updated = await prisma.endpoint.findUnique({
      where: { id: endpointId },
      include: { events: { include: { event: true } } },
    });

    sendSuccess(res, updated);
  },
);
export default router;
