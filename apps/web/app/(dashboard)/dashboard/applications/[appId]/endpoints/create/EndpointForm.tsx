"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { Textarea } from "@repo/ui/components/textarea";

import { Label } from "@repo/ui/components/label";
import { createEndpointAction, CreateEndpointState } from "@/actions/endpoint";
import { useRouter } from "next/navigation";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      disabled={pending}
      className="bg-indigo-600 hover:bg-indigo-700 text-white dark:bg-indigo-600 dark:hover:bg-indigo-700"
    >
      {pending ? (
        <>
          <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
          Creating...
        </>
      ) : (
        "Create Endpoint"
      )}
    </Button>
  );
}

export function EndpointForm({ appId }: { appId: string }) {
  const [state, formAction] = useActionState(
    createEndpointAction.bind(null, { appId }),
    {},
  );
  const router = useRouter();
  useEffect(() => {
    if (state.globalError) {
      toast.error(state.globalError);
    }
    if (state.success) {
      router.push(`/dashboard/applications/${appId}/endpoints`);
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-0 max-w-2xl">
      <div className="space-y-3 mb-7">
        <Label className="text-sm font-semibold text-foreground">
          Endpoint URL
        </Label>
        <Input
          name="url"
          placeholder="e.g. https://www.example.com/webhook"
          autoComplete="off"
          className="bg-transparent! placeholder:text-muted-foreground/50 focus-visible:ring-indigo-500/30 rounded-sm h-10 text-base!"
          aria-invalid={!!state.errors?.url}
        />
        {state.errors?.url && (
          <p className="text-xs text-destructive mt-1">{state.errors.url[0]}</p>
        )}
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-semibold text-foreground">
          Description{" "}
          <span className="text-muted-foreground font-normal">(optional)</span>
        </Label>
        <Textarea
          name="description"
          placeholder="An optional description of what this endpoint is used for."
          rows={7}
          className="bg-transparent! placeholder:text-muted-foreground/50 focus-visible:ring-indigo-500/30 min-h-22 text-base!"
          aria-invalid={!!state.errors?.description}
        />
        {state.errors?.description && (
          <p className="text-xs text-destructive mt-1">
            {state.errors.description[0]}
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 mt-5">
        <Button
          type="button"
          variant="outline"
          className="text-muted-foreground"
        >
          Cancel
        </Button>
        <SubmitButton />
      </div>
    </form>
  );
}
