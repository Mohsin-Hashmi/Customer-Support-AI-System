import { z } from "zod";

export const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  MONGODB_URI: z
    .string()
    .min(1, "MONGODB_URI is required")
    .refine((value) => /^mongodb(?:\+srv)?:\/\//.test(value), {
      message: "MONGODB_URI must start with mongodb:// or mongodb+srv://",
    }),
  JWT_SECRET: z.string().min(32),
  CORS_ORIGIN: z.string().url().default("http://localhost:3000"),
  REDIS_URL: z.url({ protocol: /^rediss?$/ }),
});
