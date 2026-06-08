import { z } from "zod";

export const signupSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(64, "Name must be at most 64 characters")
    .trim(),
  email: z.email("Enter a valid email address").trim().toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[0-9]/, "Must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Must contain at least one special character"),
});

export type SignupInput = z.infer<typeof signupSchema>;

export const signinSchema = z.object({
  email: z.email("Enter a valid email address").trim().toLowerCase(),
  password: z
    .string()
    .min(1, "Password is required")
    .max(128, "Password is too long"),
});
export const apiKeySchema = z.object({
  name: z
    .string()
    .min(1, "Key name must be at least 1 character")
    .max(64, "Key name must be at most 64 characters")
    .trim(),
});
export type SigninInput = z.infer<typeof signinSchema>;
