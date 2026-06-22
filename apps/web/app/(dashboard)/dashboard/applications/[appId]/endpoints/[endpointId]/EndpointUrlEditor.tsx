"use client";

import { updateEndpointUrlAction } from "@/actions/endpoint";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { Pencil } from "lucide-react";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";

export function EndpointUrlEditor({
  appId,
  endpointId,
  initialUrl,
}: {
  appId: string;
  endpointId: string;
  initialUrl: string;
}) {
  const [editing, setEditing] = useState(false);
  const [url, setUrl] = useState(initialUrl);

  const [state, formAction, isPending] = useActionState(
    updateEndpointUrlAction.bind(null, { appId, endpointId }),
    {},
  );

  useEffect(() => {
    if (state.success) {
      setEditing(false);
      toast.success("Endpoint URL updated.");
    }
    if (!state.success && state.message) {
      toast.error(state.message);
    }
  }, [state]);

  if (!editing) {
    return (
      <div className="flex items-center gap-2 group">
        <p className="text-gray-800 dark:text-foreground font-semibold">
          {initialUrl}
        </p>
        <Button
          variant={"ghost"}
          onClick={() => {
            setUrl(initialUrl);
            setEditing(true);
          }}
          aria-label="Edit endpoint URL"
        >
          <Pencil className="size-3.5" />
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex items-start gap-2">
      <div className="flex-1 space-y-1.5">
        <Input
          name="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          autoFocus
          className="rounded-sm "
        />
        {state.errors?.url && (
          <p className="text-xs text-destructive">{state.errors.url[0]}</p>
        )}
      </div>
      <Button
        variant="outline"
        disabled={isPending}
        onClick={() => {
          setUrl(initialUrl);
          setEditing(false);
        }}
        aria-label="Cancel"
      >
        Cancel
      </Button>
      <Button
        type="submit"
        className="px-3"
        disabled={isPending}
        aria-label="Save"
      >
        Save
      </Button>
    </form>
  );
}
