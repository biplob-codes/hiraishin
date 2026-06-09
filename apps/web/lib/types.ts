export type ErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "CONFLICT"
  | "INTERNAL_ERROR";

type ApiError<T> = {
  code: ErrorCode;
  message: string;
  details?: T;
};
export type ApiResponse<T, E> =
  | { success: true; data: T }
  | { success: false; error: ApiError<E> };
