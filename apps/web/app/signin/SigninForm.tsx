"use client";

import { signinAction } from "@/actions/signin";
import FormField from "@repo/ui/components/FormField";
import PasswordField from "@repo/ui/components/PasswordField";
import SubmitButton from "@repo/ui/components/SubmitButton";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { toast } from "sonner";

export function SigninForm() {
  const [state, action, isPending] = useActionState(signinAction, {});
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      router.push("/dashboard");
    }
    if (!state.success && state.message) toast.error(state.message);
  }, [state]);

  return (
    <form action={action} className="space-y-3.5 w-full" noValidate>
      <FormField
        label="Email"
        name="email"
        type="email"
        defaultValue={state.fields?.email}
        disabled={isPending}
        autoComplete="email"
        placeholder="fourthhokage@konoha.com"
        errorMessages={state.fieldErrors?.email}
      />
      <PasswordField
        label="Password"
        name="password"
        disabled={isPending}
        autoComplete="current-password"
        placeholder="Your password"
        errorMessages={state.fieldErrors?.password}
      />

      <SubmitButton
        title="Sign In"
        pendingTitle="Signing In..."
        isPending={isPending}
        classNames="w-full mt-3"
      />

      <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
        Don&apos;t have an account?{" "}
        <Link
          href="/sign-up"
          className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 font-medium transition-colors"
        >
          Create one
        </Link>
      </p>
    </form>
  );
}
