"use client";

import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { Textarea } from "@repo/ui/components/textarea";
import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { createEndpointAction } from "@/actions/endpoint";
import { Label } from "@repo/ui/components/label";
import SubmitButton from "@repo/ui/components/SubmitButton";
import { useRouter } from "next/navigation";

export function EndpointForm({ appId }: { appId: string }) {
  const [state, formAction, isPending] = useActionState(
    createEndpointAction.bind(null, { appId }),
    {},
  );

  const router = useRouter();
  useEffect(() => {
    if (!state.success && state.message) {
      toast.error(state.message);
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
        <SubmitButton
          title="Create Endpoint"
          isPending={isPending}
          pendingTitle="Creating Endpoint..."
        />
      </div>
    </form>
  );
}
