"use server";

import { requireUser } from "@/lib/auth";
import { internalFetch } from "@/lib/internal-fetch";
import { getErrorMessage } from "@/utils/error-message";
import { EventType } from "@repo/db";
import { revalidatePath } from "next/cache";

type EventTypeError = {
  name?: string[];
  description?: string[];
};

type EventTypeState = {
  success?: boolean;
  message?: string;
  errors?: EventTypeError;
};

export async function createEventTypeAction(
  _ctx: Record<string, never>,
  _prev: EventTypeState,
  formData: FormData,
): Promise<EventTypeState> {
  try {
    const user = await requireUser();
    const raw = {
      name: formData.get("name") as string,
      description: (formData.get("description") as string) || undefined,
    };
    const result = await internalFetch<EventType, EventTypeError>(
      "/api/v1/event-types",
      {
        method: "POST",
        headers: { "x-user-id": user.id },
        body: JSON.stringify(raw),
      },
    );
    if (!result.success)
      return { success: false, errors: result.error.details };
    revalidatePath("/dashboard/event-types");
    return { success: true };
  } catch (err) {
    return { success: false, message: getErrorMessage(err) };
  }
}
