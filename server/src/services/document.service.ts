import { Types } from "mongoose";
import { DocumentModel } from "../models/document.model.js";
import { enqueueDocumentIngestion } from "./document-queue.service.js";
import { AppError } from "../types/app-error.js";
import type {
  AddDocumentUrlInput,
  AddDocumentUrlResult,
} from "../types/document.type.js";

/** Saves a tenant-owned URL source and schedules its ingestion. */
export async function addDocumentUrl(
  orgId: string,
  input: AddDocumentUrlInput,
): Promise<AddDocumentUrlResult> {
  const document = await DocumentModel.create({
    orgId: new Types.ObjectId(orgId),
    sourceType: "url",
    sourceUrl: input.url,
  });

  let jobId: string;
  try {
    jobId = await enqueueDocumentIngestion({
      documentId: document._id.toString(),
      orgId,
      version: document.version,
    });
  } catch {
    await DocumentModel.updateOne(
      { _id: document._id, orgId: document.orgId },
      {
        status: "failed",
        failureReason: "The ingestion job could not be queued.",
      },
    );

    throw new AppError(
      503,
      "INGESTION_QUEUE_UNAVAILABLE",
      "The document was saved, but ingestion could not be scheduled.",
    );
  }

  return {
    document: {
      id: document._id.toString(),
      sourceType: document.sourceType,
      status: document.status,
      sourceUrl: document.sourceUrl ?? input.url,
      version: document.version,
      chunkCount: document.chunkCount,
    },
    jobId,
  };
}
