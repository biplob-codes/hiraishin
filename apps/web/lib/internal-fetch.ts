import { ApiResponse } from "./types";

export const internalFetch = async <T, E>(
  url: string,
  options: RequestInit = {},
): Promise<ApiResponse<T, E>> => {
  try {
    const response = await fetch(`${process.env.BACKEND_URL}${url}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "x-internal-secret": process.env.BACKEND_INTERNAL_SECRET!,
        ...options.headers,
      },
    });
    const json = await response.json();
    return json as ApiResponse<T, E>;
  } catch {
    return {
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Failed to reach backend" },
    };
  }
};
