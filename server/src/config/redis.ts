import { Redis } from "ioredis";
import { env } from "./env.js";

/** Shared connection for API queue producers; fail quickly if Redis is unavailable. */
export const redisQueueConnection = new Redis(env.REDIS_URL, {
  lazyConnect: true,
  maxRetriesPerRequest: 1,
});

/** Creates the dedicated Redis connection required by a BullMQ worker. */
export function createWorkerRedisConnection(): Redis {
  return new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: null,
  });
}

/** Connects the API's Redis client and confirms the Redis server responds. */
export async function connectRedis(): Promise<void> {
  if (redisQueueConnection.status === "wait") {
    await redisQueueConnection.connect();
  }

  await redisQueueConnection.ping();
  console.info("Connected to Redis");
}

/** Checks Redis availability for the health endpoint. */
export async function isRedisConnected(): Promise<boolean> {
  try {
    return (await redisQueueConnection.ping()) === "PONG";
  } catch {
    return false;
  }
}

/** Closes the API's Redis connection during shutdown or startup failure. */
export async function closeRedisConnection(): Promise<void> {
  if (redisQueueConnection.status === "ready") {
    await redisQueueConnection.quit();
    return;
  }

  redisQueueConnection.disconnect();
}
