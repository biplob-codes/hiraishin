import type { Metadata } from "next";
import { SignupForm } from "./SignupForm";

export const metadata: Metadata = {
  title: "Create account — Hiraishin",
};

export default function SignupPage() {
  return (
    <main
      className="
        relative min-h-screen w-full flex items-center justify-center px-4 py-16
        overflow-hidden

        /* Light mode base */
        bg-slate-50
        /* Dark mode base */
        dark:bg-zinc-950
      "
    >
      <div
        aria-hidden
        className="
    pointer-events-none absolute inset-0
    bg-[linear-gradient(to_right,rgb(148_163_184/0.15)_1px,transparent_1px),linear-gradient(to_bottom,rgb(148_163_184/0.15)_1px,transparent_1px)]
    bg-size-[48px_48px]
    dark:bg-[linear-gradient(to_right,rgb(255_255_255/0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.045)_1px,transparent_1px)]
  "
      />

      <div
        aria-hidden
        className="
          pointer-events-none absolute left-1/2 top-1/2
          -translate-x-1/2 -translate-y-1/2
          h-[500px] w-[500px] rounded-full
          bg-indigo-500/10 dark:bg-indigo-600/10
          blur-[100px]
        "
      />

      <div className="relative z-10 w-full max-w-sm">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Hiraishin
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
            Start delivering webhooks in minutes
          </p>
        </div>

        <SignupForm />
      </div>
    </main>
  );
}
