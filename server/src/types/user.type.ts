import type { Types } from "mongoose";

export type UserRole = "admin" | "agent";

export interface User {
  orgId: Types.ObjectId;
  email: string;
  passwordHash: string;
  role: UserRole;
}
