import type { RequestHandler } from "express";
import { AUTH_COOKIE_NAME, AUTH_TOKEN_TTL_SECONDS } from "../config/auth.js";
import { env } from "../config/env.js";
import { login, logout, signup } from "../services/auth.service.js";
import type { Request, Response } from "express";
const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/api/v1",
};

/** Creates the organization and first admin, then sets their session cookie. */
export const signupController: RequestHandler = async (
  request: Request,
  response: Response,
) => {
  const result = await signup(request.body);
  response.cookie(AUTH_COOKIE_NAME, result.token, {
    ...cookieOptions,
    maxAge: AUTH_TOKEN_TTL_SECONDS * 1000,
  });
  response.status(201).json({ user: result.user });
};

/** Checks staff credentials and sets the session cookie after login. */
export const loginController: RequestHandler = async (
  request: Request,
  response: Response,
) => {
  const result = await login(request.body);
  response.cookie(AUTH_COOKIE_NAME, result.token, {
    ...cookieOptions,
    maxAge: AUTH_TOKEN_TTL_SECONDS * 1000,
  });
  response.json({ user: result.user });
};

/** Clears the staff session cookie to log the user out. */
export const logoutController: RequestHandler = (
  _request: Request,
  response: Response,
) => {
  logout();
  response.clearCookie(AUTH_COOKIE_NAME, cookieOptions);
  response.status(204).send();
};

/** Returns the authenticated user's profile. */
export const meController: RequestHandler = (
  request: Request,
  response: Response,
) => {
  response.json({ user: request.authUser });
};
