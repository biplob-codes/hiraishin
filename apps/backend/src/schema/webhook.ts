import { z } from "zod";
export const createWebhookSchema = z.object({
  applicationId: z.uuid(),
  eventType: z.string().min(1).max(256),
  payload: z.record(z.string(), z.unknown()),
});
