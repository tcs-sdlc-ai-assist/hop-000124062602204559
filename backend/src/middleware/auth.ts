import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import config from "../config";
import { AuthPayload } from "../types";
import { AuthError } from "../errors";
import { ApiKey } from "../models/ApiKey";

export const authenticateJWT = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next(new AuthError("Invalid or missing token"));
    return;
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, config.jwtSecret) as AuthPayload;
    req.user = { userId: decoded.userId, email: decoded.email };
    next();
  } catch {
    next(new AuthError("Invalid or missing token"));
  }
};

export const authenticateApiKey = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const rawKey = req.headers["x-api-key"];
  if (!rawKey || typeof rawKey !== "string") {
    next(new AuthError("Invalid API key"));
    return;
  }

  try {
    const apiKeys = await ApiKey.find({});
    for (const apiKey of apiKeys) {
      const match = await bcrypt.compare(rawKey, apiKey.keyHash);
      if (match) {
        req.user = { userId: apiKey.userId.toString(), email: "" };
        next();
        return;
      }
    }
    next(new AuthError("Invalid API key"));
  } catch (err) {
    next(new AuthError("Invalid API key"));
  }
};

export const authenticateAny = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, config.jwtSecret) as AuthPayload;
      req.user = { userId: decoded.userId, email: decoded.email };
      next();
      return;
    } catch {
      // JWT failed — fall through to API key
    }
  }

  const rawKey = req.headers["x-api-key"];
  if (rawKey && typeof rawKey === "string") {
    try {
      const apiKeys = await ApiKey.find({});
      for (const apiKey of apiKeys) {
        const match = await bcrypt.compare(rawKey, apiKey.keyHash);
        if (match) {
          req.user = { userId: apiKey.userId.toString(), email: "" };
          next();
          return;
        }
      }
    } catch {
      // API key lookup failed — fall through to error
    }
  }

  next(new AuthError("Invalid or missing token"));
};

export const optionalAuth = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next();
    return;
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, config.jwtSecret) as AuthPayload;
    req.user = { userId: decoded.userId, email: decoded.email };
  } catch {
    // Token invalid — continue without user
  }
  next();
};
