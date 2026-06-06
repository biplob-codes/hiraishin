import { NextFunction, Request, Response } from "express";
declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}
export const authenticate = (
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
    return res.status(401).json({ error: "Unauthorized" });
  }
};
