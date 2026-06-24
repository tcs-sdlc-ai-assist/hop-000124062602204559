import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { LinkService } from "../services/LinkService";
import { QRCodeService } from "../services/QRCodeService";
import { authenticateAny, optionalAuth } from "../middleware/auth";
import { anonymousLimiter } from "../middleware/rateLimiter";
import { validate } from "../middleware/validate";
import { ValidationError } from "../errors";

const router = Router();

const createLinkSchema = z.object({
  longUrl: z
    .string()
    .url("Must be a valid URL")
    .max(2048, "URL must not exceed 2048 characters")
    .refine(
      (val) => val.startsWith("http://") || val.startsWith("https://"),
      "URL must start with http:// or https://"
    ),
  customAlias: z
    .string()
    .regex(
      /^[a-zA-Z0-9\-_]{3,32}$/,
      "Alias must be 3-32 alphanumeric, hyphen, or underscore characters"
    )
    .optional(),
  tags: z
    .array(z.string().regex(/^[a-zA-Z0-9\-_]{1,24}$/, "Invalid tag format"))
    .max(10, "Maximum 10 tags allowed")
    .optional(),
  expiresAt: z
    .string()
    .datetime({ message: "Must be a valid ISO 8601 datetime" })
    .refine(
      (val) => new Date(val) > new Date(),
      "Expiration date must be in the future"
    )
    .optional(),
});

const editLinkSchema = z.object({
  tags: z
    .array(z.string().regex(/^[a-zA-Z0-9\-_]{1,24}$/, "Invalid tag format"))
    .max(10, "Maximum 10 tags allowed")
    .optional(),
  expiresAt: z
    .string()
    .datetime({ message: "Must be a valid ISO 8601 datetime" })
    .optional(),
  active: z.boolean().optional(),
  title: z.string().optional(),
});

// POST / — optionalAuth so anonymous users can create links (rate-limited)
router.post(
  "/",
  optionalAuth,
  (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      anonymousLimiter(req, res, next);
    } else {
      next();
    }
  },
  validate(createLinkSchema),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const link = await LinkService.createLink(req.body, req.user?.userId);
      res.status(201).json(link);
    } catch (err) {
      next(err);
    }
  }
);

// GET / — authenticated only
router.get(
  "/",
  authenticateAny,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
      const rawPageSize = parseInt(req.query.pageSize as string, 10) || 20;

      if (rawPageSize > 50 || rawPageSize < 1) {
        throw new ValidationError("pageSize must be between 1 and 50");
      }

      const pageSize = rawPageSize;
      const tag = req.query.tag as string | undefined;

      const result = await LinkService.listLinks(
        req.user!.userId,
        page,
        pageSize,
        tag
      );
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }
);

// GET /:id — authenticated only
router.get(
  "/:id",
  authenticateAny,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const link = await LinkService.getLink(req.params.id, req.user!.userId);
      res.status(200).json(link);
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /:id — authenticated only
router.patch(
  "/:id",
  authenticateAny,
  validate(editLinkSchema),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const link = await LinkService.updateLink(
        req.params.id,
        req.user!.userId,
        req.body
      );
      res.status(200).json(link);
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /:id — authenticated only
router.delete(
  "/:id",
  authenticateAny,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await LinkService.deleteLink(req.params.id, req.user!.userId);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
);

// GET /:id/stats — authenticated only
router.get(
  "/:id/stats",
  authenticateAny,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const from = req.query.from as string | undefined;
      const to = req.query.to as string | undefined;
      const stats = await LinkService.getAnalytics(
        req.params.id,
        req.user!.userId,
        from,
        to
      );
      res.status(200).json(stats);
    } catch (err) {
      next(err);
    }
  }
);

// GET /:id/qr — authenticated only
router.get(
  "/:id/qr",
  authenticateAny,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const link = await LinkService.getLink(req.params.id, req.user!.userId);
      const shortUrl = link.shortUrl as string;
      const buffer = await QRCodeService.generateQR(shortUrl);
      res.setHeader("Content-Type", "image/png");
      res.status(200).send(buffer);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
