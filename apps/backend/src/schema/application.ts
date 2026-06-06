import { z } from "zod";

export const createApplicationSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(64, "Name must be 64 characters or less"),
});

export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;
