import { model, Schema } from "mongoose";
import type { KnowledgeDocument } from "../types/document.type.js";

const documentSchema = new Schema<KnowledgeDocument>(
  {
    orgId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },
    sourceType: {
      type: String,
      enum: ["pdf", "docx", "txt", "url"],
      required: true,
    },
    status: {
      type: String,
      enum: ["queued", "processing", "ready", "failed"],
      default: "queued",
      required: true,
    },
    hash: {
      type: String,
      default: null,
    },
    version: {
      type: Number,
      min: 1,
      default: 1,
      required: true,
    },
    chunkCount: {
      type: Number,
      min: 0,
      default: 0,
      required: true,
    },
    fileName: {
      type: String,
      trim: true,
    },
    sourceUrl: {
      type: String,
      trim: true,
    },
    title: {
      type: String,
      trim: true,
    },
    failureReason: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
);

documentSchema.index({ orgId: 1, status: 1 });

export const DocumentModel = model<KnowledgeDocument>(
  "Document",
  documentSchema,
);
