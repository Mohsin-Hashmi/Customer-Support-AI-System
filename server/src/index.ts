import cors from "cors";
import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import { connectDatabase } from "./config/connection-db.js";
import { env } from "./config/env.js";
import {
  closeRedisConnection,
  connectRedis,
  isRedisConnected,
} from "./config/redis.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import { authRoutes } from "./routes/auth.routes.js";
import { documentsRoutes } from "./routes/documents.routes.js";
import type { Request, Response } from "express";

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json());

app.get("/", (_request: Request, response: Response) => {
  response.json({ status: "ok", message: "Customer Support API is running" });
});

app.get("/health", async (_request: Request, response: Response) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  const redisConnected = await isRedisConnected();
  const dependenciesConnected = databaseConnected && redisConnected;

  response.status(dependenciesConnected ? 200 : 503).json({
    status: dependenciesConnected ? "ok" : "unavailable",
    dependencies: {
      database: databaseConnected ? "connected" : "unavailable",
      redis: redisConnected ? "connected" : "unavailable",
    },
  });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/documents", documentsRoutes);

app.use(errorMiddleware);

async function startServer(): Promise<void> {
  try {
    await connectDatabase();
    await connectRedis();

    app.listen(env.PORT, () => {
      console.info(`Server listening on port ${env.PORT}`);
    });
  } catch (error) {
    await closeRedisConnection().catch(() => undefined);
    await mongoose.disconnect().catch(() => undefined);
    console.error("Failed to start the server:", error);
    process.exitCode = 1;
  }
}

void startServer();
