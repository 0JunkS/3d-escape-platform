import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const JWT_SECRET = process.env.SESSION_SECRET || "escape-secret-key-2025";

export interface AuthenticatedRequest extends Request {
  userId?: number;
  userNickname?: string;
}

export function signToken(userId: number, nickname: string): string {
  return jwt.sign({ userId, nickname }, JWT_SECRET, { expiresIn: "30d" });
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { userId: number; nickname: string };
    req.userId = payload.userId;
    req.userNickname = payload.nickname;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

export function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    try {
      const payload = jwt.verify(token, JWT_SECRET) as { userId: number; nickname: string };
      req.userId = payload.userId;
      req.userNickname = payload.nickname;
    } catch {
      // ignore
    }
  }
  next();
}
