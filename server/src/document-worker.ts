import { Worker } from "bullmq";
import mongoose from "mongoose";
import { connectDatabase } from "./config/connection-db.js";
import { createWorkerRedisConnection } from "./config/redis.js";
import {
  DOCUMENT_INGESTION_QUEUE_NAME,
  PROCESS_DOCUMENT_JOB_NAME,
} from "./config/queues.js";
import { DocumentModel } from "./models/document.model.js";
import type { DocumentIngestionJobData } from "./types/document.type.js";

const workerConnection = createWorkerRedisConnection();
let documentWorker: Worker<DocumentIngestionJobData> | undefined;

/** Prints the job metadata so we can confirm the worker received it. */
function receiveDocumentJob(job: {
  id?: string;
  name: string;
  data: DocumentIngestionJobData;
}): void {
  console.info("Received document job", {
    jobId: job.id,
    jobName: job.name,
    documentId: job.data.documentId,
    orgId: job.data.orgId,
    version: job.data.version,
  });
}

/** Closes the worker, Redis, and MongoDB connections on process shutdown. */
async function shutdown(signal: string): Promise<void> {
  console.info(`Received ${signal}; closing document worker.`);
  await documentWorker?.close();
  if (workerConnection.status === "ready") {
    await workerConnection.quit();
  } else {
    workerConnection.disconnect();
  }
  await mongoose.disconnect();
}

/** Connects dependencies and starts listening to the document queue. */
async function startWorker(): Promise<void> {
  try {
    await connectDatabase();
    await workerConnection.ping();

    documentWorker = new Worker<DocumentIngestionJobData>(
      DOCUMENT_INGESTION_QUEUE_NAME,
      async (job) => {
        if (job.name !== PROCESS_DOCUMENT_JOB_NAME) {
          throw new Error(`Unsupported document job: ${job.name}`);
        }

        const document = await DocumentModel.findOneAndUpdate(
          {
            _id: job.data.documentId,
            orgId: job.data.orgId,
            version: job.data.version,
          },
          { $set: { status: "processing", failureReason: null } },
          { new: true },
        );

        if (!document) {
          console.warn("Document job references a document that was not found", {
            jobId: job.id,
            documentId: job.data.documentId,
            orgId: job.data.orgId,
          });
          return;
        }

        receiveDocumentJob(job);
      },
      { connection: workerConnection, concurrency: 1 },
    );

    documentWorker.on("completed", (job) => {
      console.info(`Document job received and acknowledged: ${job.id}`);
    });
    documentWorker.on("failed", (job, error) => {
      console.error(`Document job failed: ${job?.id ?? "unknown"}: ${error.message}`);
    });

    console.info("Document worker is listening for jobs");
  } catch (error) {
    await workerConnection.quit().catch(() => undefined);
    await mongoose.disconnect().catch(() => undefined);
    console.error("Failed to start document worker:", error);
    process.exitCode = 1;
  }
}

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));

void startWorker();
