import { z } from "zod";

export const createEventTypeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(256, "Name must be 256 characters or less")
    .regex(
      /^[a-z0-9]+(\.[a-z0-9]+)*$/,
      "Name must be dot-separated lowercase (e.g. payment.succeeded)",
    ),
  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or less")
    .optional(),
});

export type CreateEventTypeInput = z.infer<typeof createEventTypeSchema>;
