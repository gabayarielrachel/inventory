import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config.js";

export const protect = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res
      .status(401)
      .json({
        success: false,
        error: "Authorization header missing or invalid",
      });
    return;
  }

  const token = authHeader.split(" ")[1] as string;

  try {
    const decoded = jwt.verify(token, config.JWT_ACCESS_SECRET) as unknown as {
      userId: number;
      email: string;
      family: string;
    };

    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      family_name: decoded.family,
    };

    next();
  } catch (err) {
    res
      .status(401)
      .json({ success: false, error: "Invalid or expired access token" });
    return;
  }
};
