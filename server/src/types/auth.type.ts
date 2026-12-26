import type { z } from "zod";
import type { loginSchema, signupSchema } from "../schemas/auth.schema.js";
import type { UserRole } from "./user.type.js";

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export interface AuthenticatedUser {
  id: string;
  orgId: string;
  email: string;
  role: UserRole;
}

export interface AuthTokenClaims {
  sub: string;
  orgId: string;
  role: UserRole;
}

export interface AuthResult {
  token: string;
  user: AuthenticatedUser;
}
