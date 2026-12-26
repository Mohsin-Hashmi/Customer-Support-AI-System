import cors from "cors";
import express from "express";
import helmet from "helmet";
import { connectDatabase } from "./config/connection-db.js";
import type { Request, Response } from "express";

const app = express();
const port = Number(process.env.PORT ?? 4000);
const corsOrigin = process.env.CORS_ORIGIN ?? "http://localhost:3000";

app.use(helmet());
app.use(cors({ origin: corsOrigin }));
app.use(express.json());

app.get("/", (_request: Request, response: Response) => {
  response.json({ status: "ok", message: "Customer Support API is running" });
});

app.get("/health", (_request: Request, response: Response) => {
  response.json({ status: "ok", message: "Customer Support API is healthy" });
});

async function startServer(): Promise<void> {
  try {
    await connectDatabase();

    app.listen(port, () => {
      console.info(`Server listening on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start the server:", error);
    process.exitCode = 1;
  }
}

void startServer();
