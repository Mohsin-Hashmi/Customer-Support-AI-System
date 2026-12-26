import { model, Schema } from "mongoose";
import type { User } from "../types/user.type.js";

const userSchema = new Schema<User>(
  {
    orgId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["admin", "agent"],
      required: true,
    },
  },
  { timestamps: true },
);

// Login accepts email alone, so each email must identify one staff account.
userSchema.index({ email: 1 }, { unique: true });

export const UserModel = model<User>("User", userSchema);
