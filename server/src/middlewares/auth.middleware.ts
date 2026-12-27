import type { RequestHandler } from "express";
import { AUTH_COOKIE_NAME } from "../config/auth.js";
import { AppError } from "../types/app-error.js";
import { getAuthenticatedUser } from "../services/auth.service.js";
import type { Request, Response, NextFunction } from "express";

export const requireStaffAuth: RequestHandler = async (
  request: Request,
  _response: Response,
  next: NextFunction,
) => {
  const cookie = request.headers.cookie
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${AUTH_COOKIE_NAME}=`));
  const token = cookie?.slice(AUTH_COOKIE_NAME.length + 1);

  if (!token) {
    throw new AppError(401, "UNAUTHENTICATED", "Authentication is required.");
  }

  request.authUser = await getAuthenticatedUser(token);
  next();
};

/** Allows access only to authenticated admin users. */
export const requireAdmin: RequestHandler = (
  request: Request,
  _response: Response,
  next: NextFunction,
) => {
  if (!request.authUser) {
    next(new AppError(401, "UNAUTHENTICATED", "Authentication is required."));
    return;
  }

  if (request.authUser.role !== "admin") {
    next(new AppError(403, "FORBIDDEN", "Admin access is required."));
    return;
  }

  next();
};
