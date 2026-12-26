import mongoose from "mongoose";

/** Connect the application to MongoDB using the URI from the environment. */
export async function connectDatabase(): Promise<void> {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error(
      "MONGODB_URI is not set. Add it to the server environment.",
    );
  }

  await mongoose.connect(mongoUri);
  console.info("Connected to MongoDB");
}
