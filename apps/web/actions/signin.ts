"use server";

import { auth } from "@/lib/auth";
import { signinSchema } from "@/lib/schema";
import { getErrorMessage } from "@/utils/error-message";

export type SigninState = {
  success?: boolean;
  message?: string;
  fields?: {
    email?: string;
  };
  fieldErrors?: {
    email?: string[];
    password?: string[];
  };
};

export async function signinAction(
  _prevState: SigninState,
  formData: FormData,
): Promise<SigninState> {
  try {
    const raw = {
      email: formData.get("email") as string,
      password: formData.get("password") as string,
    };

    const result = signinSchema.safeParse(raw);

    if (!result.success) {
      return {
        success: false,
        fields: {
          email: raw.email,
        },
        fieldErrors: result.error.flatten().fieldErrors,
      };
    }

    await auth.api.signInEmail({
      body: { ...result.data },
    });

    return {
      success: true,
    };
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
}
