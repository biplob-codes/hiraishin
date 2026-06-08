"use server";

import { requireUser } from "@/lib/auth";
import { internalFetch } from "@/lib/internal-fetch";
import { revalidatePath } from "next/cache";

export type CreateEndpointState = {
  errors?: {
    url?: string[];
    description?: string[];
  };
  globalError?: string;
  success?: boolean;
};

export async function createEndpointAction(
  ctx: { appId: string },
  _prev: CreateEndpointState,
  formData: FormData,
): Promise<CreateEndpointState> {
  try {
    const raw = {
      url: formData.get("url") as string,
      description: (formData.get("description") as string) || undefined,
    };
    const user = await requireUser();
    const result = await internalFetch(
      `/api/v1/applications/${ctx.appId}/endpoints`,
      {
        method: "POST",
        headers: { "x-user-id": user.id },
        body: JSON.stringify(raw),
      },
    );

    revalidatePath(`/dashboard/applications/${ctx.appId}/endpoints`);
    return { success: true };
  } catch (err) {
    console.error(err);
    return {
      globalError:
        "Something went wrong while creating the endpoint. Please try again.",
    };
  }
}
