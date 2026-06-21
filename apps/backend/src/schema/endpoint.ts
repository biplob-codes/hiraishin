import { z } from "zod";

export const createEndpointSchema = z.object({
  url: z.url("Must be a valid URL"),
  description: z
    .string()
    .max(500, "Description must be under 500 characters")
    .optional(),
  eventTypeIds: z.array(z.uuid()).optional().default([]),
});
