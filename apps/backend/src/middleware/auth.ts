import { NextFunction, Request, Response } from "express";
import crypto from "crypto";
import { prisma } from "@repo/db";
declare global {
  namespace Express {
    interface Request {
      userId?: string;
      rawBody?: string;
    }
  }
}
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const internalSecret = req.headers["x-internal-secret"];
  if (internalSecret === process.env.BACKEND_INTERNAL_SECRET) {
    const userId = req.headers["x-user-id"];
    if (!userId || typeof userId !== "string") {
      return res.status(401).json({ error: "Unauthorized" });
    }
    req.userId = userId;
    next();
  } else {
    const authHeader = req.headers["authorization"];
    const rawKey = authHeader?.slice(7); // removes "Bearer "
    const underscoreIndex = rawKey?.indexOf("_");
    const apiKey = rawKey?.slice((underscoreIndex ?? -1) + 1);

    if (!apiKey) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const hashedAuthHeader = crypto
      .createHash("sha256")
      .update(apiKey)
      .digest("hex");

    const result = await prisma.apiKey.findUnique({
      where: {
        keyHash: hashedAuthHeader,
        revokedAt: null,
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
    });

    if (!result) return res.status(401).json({ error: "Unauthorized" });
    req.userId = result.ownerId;
    prisma.apiKey
      .update({
        where: { id: result.id },
        data: { lastUsedAt: new Date() },
      })
      .catch(() => {});
    next();
  }
};
