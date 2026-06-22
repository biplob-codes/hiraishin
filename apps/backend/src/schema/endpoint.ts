import { z } from "zod";

export const createEndpointSchema = z.object({
  url: z.url("Must be a valid URL"),
  description: z
    .string()
    .max(500, "Description must be under 500 characters")
    .optional(),
  eventTypeIds: z.array(z.uuid()).optional().default([]),
});

export const updateEndpointUrlSchema = z.object({
  url: z.url("Must be a valid URL"),
});

export const updateEndpointDescriptionSchema = z.object({
  description: z
    .string()
    .max(500, "Description must be under 500 characters")
    .optional(),
});

export const updateEndpointEventsSchema = z.object({
  eventTypeIds: z.array(z.uuid()).optional().default([]),
});
