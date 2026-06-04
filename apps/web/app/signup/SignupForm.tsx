"use client";

import { signupAction } from "@/actions/signup";
import FormField from "@repo/ui/components/FormField";
import { toast } from "sonner";
import PasswordField from "@repo/ui/components/PasswordField";
import { Button } from "@repo/ui/components/button";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";

export function SignupForm() {
  const [state, action, isPending] = useActionState(signupAction, {});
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
        label="Name"
        name="name"
        type="text"
        defaultValue={state.fields?.name}
        disabled={isPending}
        autoComplete="name"
        placeholder="Minato Namikaze"
        errorMessages={state.fieldErrors?.name}
      />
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
        disabled={isPending}
        autoComplete="new-password"
        placeholder="Strong password with uppercase, number & symbol"
        errorMessages={state.fieldErrors?.password}
      />

      <Button type="submit" disabled={isPending} className="w-full my-2">
        {isPending ? (
          <>
            <Loader2 size={14} className="animate-spin" />
            Creating account…
          </>
        ) : (
          "Create account"
        )}
      </Button>

      <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 font-medium transition-colors"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
