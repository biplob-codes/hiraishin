"use server";

import { requireUser } from "@/lib/auth";
import { internalFetch } from "@/lib/internal-fetch";
import { getErrorMessage } from "@/utils/error-message";
import { Application } from "@repo/db";

type ApplicationError = { name?: string[] };
type ApplicationState = {
  success?: boolean;
  message?: string;
  errors?: ApplicationError;
};

export async function createApplication(
  _prev: ApplicationState,
  formData: FormData,
): Promise<ApplicationState> {
  try {
    const user = await requireUser();
    const name = formData.get("name") as string;
    const result = await internalFetch<Application, ApplicationError>(
      "/api/v1/applications",
      {
        method: "POST",
        headers: { "x-user-id": user.id },
        body: JSON.stringify({ name }),
      },
    );
    if (!result.success)
      return { success: false, errors: result.error.details };
    return { success: true };
  } catch (err) {
    console.error(err);
    return { success: false, message: getErrorMessage(err) };
  }
}
