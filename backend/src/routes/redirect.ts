import { Router, Request, Response, NextFunction } from "express";
import UAParser from "ua-parser-js";
import { Link } from "../models/Link";
import { lruCacheService } from "../services/LRUCacheService";
import { clickLogger } from "../services/ClickLogger";
import { NotFoundError, GoneError } from "../errors";

const router = Router();

// eslint-disable-next-line @typescript-eslint/no-var-requires
const geoip = require("geoip-lite") as { lookup: (ip: string) => { country?: string } | null };

function getClientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket.remoteAddress || "0.0.0.0";
}

function classifyDevice(deviceType: string | undefined): "desktop" | "mobile" | "tablet" | "other" {
  if (!deviceType) {
    return "desktop";
  }
  const lower = deviceType.toLowerCase();
  if (lower === "mobile") return "mobile";
  if (lower === "tablet") return "tablet";
  if (lower === "desktop" || lower === "console" || lower === "smarttv") return "desktop";
  return "other";
}

router.get(
  "/:slug",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { slug } = req.params;

      // Check LRU cache first
      const cachedUrl = lruCacheService.get(slug);
      if (cachedUrl) {
        res.redirect(302, cachedUrl);

        // Log click asynchronously after response
        const ua = new UAParser(req.headers["user-agent"] || "");
        const ip = getClientIp(req);
        const geo = geoip.lookup(ip);
        const referrer = (req.headers.referer || req.headers.referrer || "direct") as string;

        // We need the linkId for logging — query it in background
        Link.findOne({ slug })
          .select("_id")
          .exec()
          .then((link) => {
            if (link) {
              clickLogger.log({
                linkId: link._id.toString(),
                ts: new Date(),
                referrer,
                country: geo?.country || "Unknown",
                device: classifyDevice(ua.getDevice().type),
                browser: ua.getBrowser().name || "Unknown",
              });
              Link.updateOne({ _id: link._id }, { $inc: { clickCount: 1 } }).exec().catch(() => {});
            }
          })
          .catch(() => {});
        return;
      }

      // Cache miss — query DB
      const link = await Link.findOne({ slug });

      if (!link) {
        throw new NotFoundError("Link not found");
      }

      if (!link.active) {
        throw new GoneError("This link has been disabled");
      }

      if (link.expiresAt && new Date(link.expiresAt) < new Date()) {
        throw new GoneError("This link has expired");
      }

      // Set in cache
      lruCacheService.set(slug, link.longUrl);

      // Send redirect
      res.redirect(302, link.longUrl);

      // Log click asynchronously after response
      const ua = new UAParser(req.headers["user-agent"] || "");
      const ip = getClientIp(req);
      const geo = geoip.lookup(ip);
      const referrer = (req.headers.referer || req.headers.referrer || "direct") as string;

      clickLogger.log({
        linkId: link._id.toString(),
        ts: new Date(),
        referrer,
        country: geo?.country || "Unknown",
        device: classifyDevice(ua.getDevice().type),
        browser: ua.getBrowser().name || "Unknown",
      });

      Link.updateOne({ _id: link._id }, { $inc: { clickCount: 1 } }).exec().catch(() => {});
    } catch (err) {
      next(err);
    }
  }
);

export default router;
