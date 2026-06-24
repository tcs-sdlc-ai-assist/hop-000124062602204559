import rateLimit, { RateLimitRequestHandler } from "express-rate-limit";
import config from "../config";

export const createRateLimiter = (
  windowMs: number,
  max: number
): RateLimitRequestHandler => {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many requests, please try again later" },
  });
};

export const anonymousLimiter: RateLimitRequestHandler = createRateLimiter(
  config.rateLimitWindow,
  config.rateLimitMax
);
