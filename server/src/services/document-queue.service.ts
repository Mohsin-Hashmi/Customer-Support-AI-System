import { Queue } from "bullmq";
import { redisQueueConnection } from "../config/redis.js";
import {
  DOCUMENT_INGESTION_QUEUE_NAME,
  PROCESS_DOCUMENT_JOB_NAME,
} from "../config/queues.js";
import type { DocumentIngestionJobData } from "../types/document.type.js";

const documentIngestionQueue = new Queue<
  DocumentIngestionJobData,
  void,
  typeof PROCESS_DOCUMENT_JOB_NAME
>(DOCUMENT_INGESTION_QUEUE_NAME, {
  connection: redisQueueConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
    removeOnComplete: { count: 500 },
    removeOnFail: { count: 1000 },
  },
});

/** Adds a document version to the background ingestion queue. */
export async function enqueueDocumentIngestion(
  jobData: DocumentIngestionJobData,
): Promise<string> {
  const jobId = `${jobData.orgId}-${jobData.documentId}-v${jobData.version}`;
  const job = await documentIngestionQueue.add(
    PROCESS_DOCUMENT_JOB_NAME,
    jobData,
    { jobId },
  );

  return job.id ?? jobId;
}
