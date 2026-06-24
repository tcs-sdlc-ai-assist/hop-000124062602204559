import { RequestHandler } from "express";
import { ZodSchema } from "zod";
import { ValidationError } from "../errors";

export const validate = (schema: ZodSchema): RequestHandler => {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (result.success) {
      req.body = result.data;
      next();
    } else {
      const messages = result.error.errors
        .map((e) => `${e.path.join(".")}: ${e.message}`)
        .join("; ");
      next(new ValidationError(messages));
    }
  };
};
