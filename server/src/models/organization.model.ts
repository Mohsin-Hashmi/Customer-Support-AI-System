import { model, Schema } from "mongoose";
import type { Organization } from "../types/organization.type.js";

const organizationSchema = new Schema<Organization>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    widgetKey: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },
    settings: {
      type: Schema.Types.Mixed,
      default: () => ({}),
    },
  },
  { timestamps: true },
);

export const OrganizationModel = model<Organization>(
  "Organization",
  organizationSchema,
);
