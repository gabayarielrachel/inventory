import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/error.js";

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";

  // תפיסה אוטומטית של שגיאות ולידציה מ-Zod
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: "Validation Error",
      details: err.issues.map((issue) => ({
        path: issue.path[0],
        message: issue.message,
      })),
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(statusCode).json({
      success: false,
      error: message,
    });
    return;
  }

  console.error("🔥 UNHANDLED ERROR:", err);

  res.status(500).json({
    success: false,
    error: "Something went wrong!",
  });
};
