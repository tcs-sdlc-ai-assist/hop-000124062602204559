import { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import pino from "pino";
import { AppError } from "../errors";

const logger = pino({ name: "error-handler" });

interface MongoServerError extends Error {
  code?: number;
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    logger.warn({ statusCode: err.statusCode, message: err.message }, "Operational error");
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const messages = Object.values(err.errors)
      .map((e) => e.message)
      .join("; ");
    logger.warn({ message: messages }, "Mongoose validation error");
    res.status(400).json({ error: messages });
    return;
  }

  const mongoErr = err as MongoServerError;
  if (mongoErr.name === "MongoServerError" && mongoErr.code === 11000) {
    logger.warn({ message: mongoErr.message }, "Duplicate key conflict");
    res.status(409).json({ error: "Conflict: duplicate resource" });
    return;
  }

  logger.error({ err }, "Unhandled error");
  res.status(500).json({ error: "Internal server error" });
};
