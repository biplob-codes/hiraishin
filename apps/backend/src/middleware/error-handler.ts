import { Request, Response, NextFunction } from "express";
import { AppError } from "../lib/app-error";
import { sendError } from "../lib/api-response";

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (err instanceof AppError) {
    return sendError(res, err.httpStatus, err.code, err.message, err.details);
  }
  console.error("Unexpected error:", err);
  return sendError(res, 500, "INTERNAL_ERROR", "Something went wrong");
}
