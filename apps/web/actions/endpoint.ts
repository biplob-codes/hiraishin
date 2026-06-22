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

type UpdateUrlState = {
  success?: boolean;
  message?: string;
  errors?: { url?: string[] };
};

export async function updateEndpointUrlAction(
  ctx: { appId: string; endpointId: string },
  _prev: UpdateUrlState,
  formData: FormData,
): Promise<UpdateUrlState> {
  try {
    const user = await requireUser();
    const raw = { url: formData.get("url") as string };

    const result = await internalFetch<Endpoint, { url?: string[] }>(
      `/api/v1/applications/${ctx.appId}/endpoints/${ctx.endpointId}/url`,
      {
        method: "PATCH",
        headers: { "x-user-id": user.id },
        body: JSON.stringify(raw),
      },
    );

    if (!result.success)
      return { success: false, errors: result.error.details };

    revalidatePath(
      `/dashboard/applications/${ctx.appId}/endpoints/${ctx.endpointId}`,
    );
    return { success: true };
  } catch (err) {
    return { success: false, message: getErrorMessage(err) };
  }
}

type UpdateDescriptionState = {
  success?: boolean;
  message?: string;
  errors?: { description?: string[] };
};

export async function updateEndpointDescriptionAction(
  ctx: { appId: string; endpointId: string },
  _prev: UpdateDescriptionState,
  formData: FormData,
): Promise<UpdateDescriptionState> {
  try {
    const user = await requireUser();
    const raw = {
      description: (formData.get("description") as string) || undefined,
    };

    const result = await internalFetch<Endpoint, { description?: string[] }>(
      `/api/v1/applications/${ctx.appId}/endpoints/${ctx.endpointId}/description`,
      {
        method: "PATCH",
        headers: { "x-user-id": user.id },
        body: JSON.stringify(raw),
      },
    );

    if (!result.success)
      return { success: false, errors: result.error.details };

    revalidatePath(
      `/dashboard/applications/${ctx.appId}/endpoints/${ctx.endpointId}`,
    );
    return { success: true };
  } catch (err) {
    return { success: false, message: getErrorMessage(err) };
  }
}

type UpdateEventsState = {
  success?: boolean;
  message?: string;
  errors?: { eventTypeIds?: string[] };
};

export async function updateEndpointEventsAction(
  ctx: { appId: string; endpointId: string },
  _prev: UpdateEventsState,
  formData: FormData,
): Promise<UpdateEventsState> {
  try {
    const user = await requireUser();
    const raw = { eventTypeIds: formData.getAll("eventTypeIds") as string[] };

    const result = await internalFetch<Endpoint, { eventTypeIds?: string[] }>(
      `/api/v1/applications/${ctx.appId}/endpoints/${ctx.endpointId}/events`,
      {
        method: "PATCH",
        headers: { "x-user-id": user.id },
        body: JSON.stringify(raw),
      },
    );

    if (!result.success)
      return { success: false, errors: result.error.details };

    revalidatePath(
      `/dashboard/applications/${ctx.appId}/endpoints/${ctx.endpointId}`,
    );
    return { success: true };
  } catch (err) {
    return { success: false, message: getErrorMessage(err) };
  }
}

type SecretState = {
  success?: boolean;
  message?: string;
  secret?: string;
};

export async function getEndpointSecretAction(
  _prev: SecretState,
  endpointId: string,
): Promise<SecretState> {
  try {
    const user = await requireUser();
    const result = await internalFetch<{ secret: string }, never>(
      `/api/v1/endpoints/${endpointId}/secret`,
      {
        method: "GET",
        headers: { "x-user-id": user.id },
      },
    );
    if (!result.success)
      return { success: false, message: "Failed to load secret" };
    return { success: true, secret: result.data.secret };
  } catch (err) {
    console.error(err);
    return { success: false, message: getErrorMessage(err) };
  }
}
