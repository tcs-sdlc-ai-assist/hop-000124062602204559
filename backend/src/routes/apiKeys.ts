import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { ApiKeyService } from "../services/ApiKeyService";
import { authenticateJWT } from "../middleware/auth";
import { validate } from "../middleware/validate";

const router = Router();

const createKeySchema = z.object({
  label: z.string().min(1, "Label is required").max(64, "Label must not exceed 64 characters"),
});

// POST / — create a new API key
router.post(
  "/",
  authenticateJWT,
  validate(createKeySchema),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await ApiKeyService.createKey(req.user!.userId, req.body.label);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  }
);

// GET / — list all API keys for the authenticated user
router.get(
  "/",
  authenticateJWT,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const keys = await ApiKeyService.listKeys(req.user!.userId);
      res.status(200).json({ keys });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /:id — delete an API key
router.delete(
  "/:id",
  authenticateJWT,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await ApiKeyService.deleteKey(req.params.id, req.user!.userId);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
);

export default router;
