import mongoose from "mongoose";
import { env } from "./env.js";

/** Connect the application to MongoDB using the URI from the environment. */
export async function connectDatabase(): Promise<void> {
  await mongoose.connect(env.MONGODB_URI);
  console.info("Connected to MongoDB");
}
