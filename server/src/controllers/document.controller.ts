import type { RequestHandler } from "express";
import { addDocumentUrl } from "../services/document.service.js";
import { AppError } from "../types/app-error.js";
import type { Request, Response } from "express";
/** Accepts a URL source for the authenticated admin's organization. */
export const addDocumentUrlController: RequestHandler = async (
  request: Request,
  response: Response,
) => {
  if (!request.authUser) {
    throw new AppError(401, "UNAUTHENTICATED", "Authentication is required.");
  }

  const result = await addDocumentUrl(request.authUser.orgId, request.body);
  response.status(202).json(result);
};
