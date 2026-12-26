import type { RequestHandler } from "express";
import { AUTH_COOKIE_NAME } from "../config/auth.js";
import { AppError } from "../types/app-error.js";
import { getAuthenticatedUser } from "../services/auth.service.js";

export const requireStaffAuth: RequestHandler = async (
  request,
  _response,
  next,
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
