import { z } from "zod";

export const createWebhookSchema = z.record(z.string(), z.unknown());
export type CreateWebhookInput = z.infer<typeof createWebhookSchema>;

export const webhookHeadersSchema = z.object({
  "hiraishin-app-id": z.uuid(),
  "hiraishin-event-type": z.string().optional(),
});
