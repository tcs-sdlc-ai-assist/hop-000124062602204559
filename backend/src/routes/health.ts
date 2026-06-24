import { Router, Request, Response } from "express";
import mongoose from "mongoose";

const router = Router();

router.get("/healthz", (_req: Request, res: Response): void => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

router.get("/readyz", (_req: Request, res: Response): void => {
  const state = mongoose.connection.readyState;
  if (state === 1) {
    res.status(200).json({ status: "ok" });
  } else {
    res.status(503).json({ status: "unavailable" });
  }
});

export default router;
