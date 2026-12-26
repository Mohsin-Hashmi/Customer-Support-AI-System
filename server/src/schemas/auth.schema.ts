import { z } from "zod";

const emailSchema = z.string().trim().email().toLowerCase();

export const signupSchema = z.object({
  organizationName: z.string().trim().min(2).max(100),
  email: emailSchema,
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128),
});
