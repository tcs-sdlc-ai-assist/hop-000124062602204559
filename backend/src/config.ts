import dotenv from "dotenv";

dotenv.config();

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        "Check your .env file or environment configuration."
    );
  }
  return value.trim();
}

function optional(name: string, fallback: string): string {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    return fallback;
  }
  return value.trim();
}

function optionalInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw || raw.trim() === "") {
    return fallback;
  }
  const parsed = parseInt(raw.trim(), 10);
  if (isNaN(parsed)) {
    throw new Error(
      `Environment variable ${name} must be a valid integer, got: "${raw}"`
    );
  }
  return parsed;
}

export interface Config {
  port: number;
  mongodbUri: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  allowedOrigins: string[];
  baseUrl: string;
  lruCacheMax: number;
  lruCacheTtl: number;
  clickFlushInterval: number;
  rateLimitWindow: number;
  rateLimitMax: number;
}

const config: Config = {
  port: optionalInt("PORT", 5000),
  mongodbUri: required("MONGODB_URI"),
  jwtSecret: required("JWT_SECRET"),
  jwtExpiresIn: optional("JWT_EXPIRES_IN", "7d"),
  allowedOrigins: required("ALLOWED_ORIGINS")
    .split(",")
    .map((o) => o.trim())
    .filter((o) => o.length > 0),
  baseUrl: required("BASE_URL"),
  lruCacheMax: optionalInt("LRU_CACHE_MAX", 10000),
  lruCacheTtl: optionalInt("LRU_CACHE_TTL", 3600000),
  clickFlushInterval: optionalInt("CLICK_FLUSH_INTERVAL", 5000),
  rateLimitWindow: optionalInt("RATE_LIMIT_WINDOW", 60000),
  rateLimitMax: optionalInt("RATE_LIMIT_MAX", 5),
};

export default config;
