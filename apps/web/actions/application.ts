"use server";

import { requireUser } from "@/lib/auth";
import { internalFetch } from "@/lib/internal-fetch";

export type CreateApplicationResult =
  | { success: true }
  | { success: false; error: string };

export async function createApplication(
  name: string,
): Promise<CreateApplicationResult> {
  try {
    const user = await requireUser();
    await internalFetch("/api/v1/applications", {
      method: "POST",
      headers: { "x-user-id": user.id },
      body: JSON.stringify({ name }),
    });
    return { success: true };
  } catch (err) {
    console.error(err);
    return { success: false, error: "Something went wrong. Please try again." };
  }
}
