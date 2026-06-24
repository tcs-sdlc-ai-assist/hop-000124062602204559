import "dotenv/config";
import config from "./config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import pino from "pino";
import { connectDB } from "./db/connection";
import authRouter from "./routes/auth";
import linkRouter from "./routes/links";
import apiKeyRouter from "./routes/apiKeys";
import redirectRouter from "./routes/redirect";
import healthRouter from "./routes/health";
import { errorHandler } from "./middleware/errorHandler";
import { clickLogger } from "./services/ClickLogger";

const logger = pino({ name: "server" });

const app = express();

// ---------------------------------------------------------------------------
// Global middleware
// ---------------------------------------------------------------------------
app.use(helmet());
app.use(
  cors({
    origin: config.allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/links", linkRouter);
app.use("/api/v1/keys", apiKeyRouter);
app.use("/", healthRouter);

// Redirect router MUST be last — it catches /:slug which is a wildcard param
app.use("/", redirectRouter);

// ---------------------------------------------------------------------------
// Error handler — must be registered after all routes
// ---------------------------------------------------------------------------
app.use(errorHandler);

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------
async function start(): Promise<void> {
  await connectDB();
  app.listen(config.port, () => {
    logger.info(`[server] Hop backend listening on port ${config.port}`);
  });
}

start().catch((err: unknown) => {
  logger.error(err, "[server] Failed to start");
  process.exit(1);
});

// ---------------------------------------------------------------------------
// Graceful shutdown
// ---------------------------------------------------------------------------
async function shutdown(signal: string): Promise<void> {
  logger.info(`[server] Received ${signal}, shutting down gracefully…`);
  try {
    await clickLogger.stop();
    logger.info("[server] Click logger flushed");
  } catch (err) {
    logger.error(err, "[server] Error flushing click logger");
  }
  try {
    await mongoose.connection.close();
    logger.info("[server] MongoDB connection closed");
  } catch (err) {
    logger.error(err, "[server] Error closing MongoDB connection");
  }
  process.exit(0);
}

process.on("SIGTERM", () => {
  shutdown("SIGTERM");
});

process.on("SIGINT", () => {
  shutdown("SIGINT");
});
