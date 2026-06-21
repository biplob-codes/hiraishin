"use server";

import { requireUser } from "@/lib/auth";
import { internalFetch } from "@/lib/internal-fetch";
import { getErrorMessage } from "@/utils/error-message";
import { Endpoint } from "@repo/db";
import { revalidatePath } from "next/cache";

type EndpointError = {
  url?: string[];
  description?: string[];
  eventTypeIds?: string[];
};

type EndpointState = {
  success?: boolean;
  message?: string;
  errors?: EndpointError;
};

export async function createEndpointAction(
  ctx: { appId: string },
  _prev: EndpointState,
  formData: FormData,
): Promise<EndpointState> {
  try {
    const user = await requireUser();
    const raw = {
      url: formData.get("url") as string,
      description: (formData.get("description") as string) || undefined,
      eventTypeIds: formData.getAll("eventTypeIds") as string[],
    };
    const result = await internalFetch<Endpoint, EndpointError>(
      `/api/v1/applications/${ctx.appId}/endpoints`,
      {
        method: "POST",
        headers: { "x-user-id": user.id },
        body: JSON.stringify(raw),
      },
    );
    if (!result.success)
      return { success: false, errors: result.error.details };
    revalidatePath(`/dashboard/applications/${ctx.appId}/endpoints`);
    return { success: true };
  } catch (err) {
    return { success: false, message: getErrorMessage(err) };
  }
}
