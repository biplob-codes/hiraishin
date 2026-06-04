"use server";

import { auth } from "@/lib/auth";
import { signupSchema } from "@/lib/schema";
import { getErrorMessage } from "@/utils/error-message";

export type SignupState = {
  success?: boolean;
  message?: string;
  fields?: {
    name?: string;
    email?: string;
    password?: string;
  };
  fieldErrors?: {
    name?: string[];
    email?: string[];
    password?: string[];
  };
};

export async function signupAction(
  _prevState: SignupState,
  formData: FormData,
): Promise<SignupState> {
  try {
    const raw = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      password: formData.get("password") as string,
    };
    const result = signupSchema.safeParse(raw);

    if (!result.success) {
      return {
        success: false,
        fields: {
          name: raw.name,
          email: raw.email,
        },
        fieldErrors: result.error.flatten().fieldErrors,
      };
    }

    await auth.api.signUpEmail({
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
