import { randomBytes } from "node:crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { OrganizationModel } from "../models/organization.model.js";
import { UserModel } from "../models/user.model.js";
import { env } from "../config/env.js";
import { AppError } from "../types/app-error.js";
import type {
  AuthenticatedUser,
  AuthResult,
  AuthTokenClaims,
  LoginInput,
  SignupInput,
} from "../types/auth.type.js";
import type { User } from "../types/user.type.js";

/** Converts a database user into the safe profile returned by the API. */
function toAuthenticatedUser(user: {
  _id: { toString(): string };
  orgId: { toString(): string };
  email: string;
  role: User["role"];
}): AuthenticatedUser {
  return {
    id: user._id.toString(),
    orgId: user.orgId.toString(),
    email: user.email,
    role: user.role,
  };
}

/** Creates a signed session token and safe user profile. */
function createAuthResult(user: {
  _id: { toString(): string };
  orgId: { toString(): string };
  email: string;
  role: User["role"];
}): AuthResult {
  const claims: AuthTokenClaims = {
    sub: user._id.toString(),
    orgId: user.orgId.toString(),
    role: user.role,
  };

  return {
    token: jwt.sign(claims, env.JWT_SECRET, {
      expiresIn: 60 * 60,
    }),
    user: toAuthenticatedUser(user),
  };
}

/** Checks whether a database operation failed on a unique index. */
function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

/** Creates an organization and its first admin account. */
export async function signup(input: SignupInput): Promise<AuthResult> {
  const existingUser = await UserModel.exists({ email: input.email });
  if (existingUser) {
    throw new AppError(
      409,
      "EMAIL_ALREADY_REGISTERED",
      "Email is already registered.",
    );
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const organization = await OrganizationModel.create({
    name: input.organizationName,
    widgetKey: randomBytes(32).toString("base64url"),
  });
  if (!organization) {
    throw new AppError(
      500,
      "ORGANIZATION_CREATE_FAILED",
      "Could not create the organization.",
    );
  }

  try {
    const user = await UserModel.create({
      orgId: organization._id,
      email: input.email,
      passwordHash,
      role: "admin",
    });

    return createAuthResult(user);
  } catch (error) {
    try {
      await OrganizationModel.deleteOne({ _id: organization._id });
    } catch {
      // Preserve the original user-creation error if cleanup also fails.
    }

    if (isDuplicateKeyError(error)) {
      throw new AppError(
        409,
        "EMAIL_ALREADY_REGISTERED",
        "Email is already registered.",
      );
    }

    throw error;
  }
}

/** Verifies a staff user's password and creates a session token. */
export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await UserModel.findOne({ email: input.email }).select(
    "+passwordHash",
  );

  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new AppError(
      401,
      "INVALID_CREDENTIALS",
      "Email or password is incorrect.",
    );
  }

  return createAuthResult(user);
}

/** Verifies a session token and loads the matching staff profile. */
export async function getAuthenticatedUser(
  token: string,
): Promise<AuthenticatedUser> {
  let claims: AuthTokenClaims;

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string" ||
      typeof decoded.orgId !== "string" ||
      (decoded.role !== "admin" && decoded.role !== "agent")
    ) {
      throw new Error("Invalid token claims");
    }

    claims = {
      sub: decoded.sub,
      orgId: decoded.orgId,
      role: decoded.role,
    };
  } catch {
    throw new AppError(401, "UNAUTHENTICATED", "Authentication is required.");
  }

  const user = await UserModel.findOne({
    _id: claims.sub,
    orgId: claims.orgId,
  });

  if (!user) {
    throw new AppError(401, "UNAUTHENTICATED", "Authentication is required.");
  }

  return toAuthenticatedUser(user);
}

/** Documents that JWT logout is completed by clearing the cookie in the controller. */
export function logout(): void {
  return;
}
