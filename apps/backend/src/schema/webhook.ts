import { z } from "zod";

export const createWebhookSchema = z.object({
  applicationId: z.uuid(),
  eventType: z.string().optional(),
  payload: z.record(z.string(), z.unknown()),
});

export type CreateWebhookInput = z.infer<typeof createWebhookSchema>;
