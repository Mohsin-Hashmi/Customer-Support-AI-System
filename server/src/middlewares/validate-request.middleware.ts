import type { RequestHandler } from "express";
import type { z } from "zod";
import { AppError } from "../types/app-error.js";

export function validateBody<TSchema extends z.ZodType>(
  schema: TSchema,
): RequestHandler {
  return (request, _response, next) => {
    const result = schema.safeParse(request.body);
    if (!result.success) {
      const message = result.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ");
      next(new AppError(400, "VALIDATION_ERROR", message));
      return;
    }

    request.body = result.data;
    next();
  };
}
