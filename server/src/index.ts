import cors from "cors";
import express from "express";
import helmet from "helmet";
import { connectDatabase } from "./config/connection-db.js";
import { env } from "./config/env.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import type { Request, Response } from "express";

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());

app.get("/", (_request: Request, response: Response) => {
  response.json({ status: "ok", message: "Customer Support API is running" });
});

app.get("/health", (_request: Request, response: Response) => {
  response.json({ status: "ok", message: "Customer Support API is healthy" });
});

app.use(errorMiddleware);

async function startServer(): Promise<void> {
  try {
    await connectDatabase();

    app.listen(env.PORT, () => {
      console.info(`Server listening on port ${env.PORT}`);
    });
  } catch (error) {
    console.error("Failed to start the server:", error);
    process.exitCode = 1;
  }
}

void startServer();
