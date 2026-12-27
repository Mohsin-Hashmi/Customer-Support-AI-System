import type { Types } from "mongoose";
import type { z } from "zod";
import type { addDocumentUrlSchema } from "../schemas/document.schema.js";

export type DocumentSourceType = "pdf" | "docx" | "txt" | "url";
export type DocumentStatus = "queued" | "processing" | "ready" | "failed";
export type AddDocumentUrlInput = z.infer<typeof addDocumentUrlSchema>;

export interface DocumentIngestionJobData {
  documentId: string;
  orgId: string;
  version: number;
}

export interface QueuedDocumentSummary {
  id: string;
  sourceType: DocumentSourceType;
  status: DocumentStatus;
  sourceUrl: string;
  version: number;
  chunkCount: number;
}

export interface AddDocumentUrlResult {
  document: QueuedDocumentSummary;
  jobId: string;
}

export interface KnowledgeDocument {
  orgId: Types.ObjectId;
  sourceType: DocumentSourceType;
  status: DocumentStatus;
  hash: string | null;
  version: number;
  chunkCount: number;
  fileName?: string;
  sourceUrl?: string;
  title?: string;
  failureReason: string | null;
}
