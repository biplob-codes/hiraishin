"use client";

import { Button } from "@repo/ui/components/button";
import { Textarea } from "@repo/ui/components/textarea";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Pencil, Check, X, SquarePen } from "lucide-react";
import { updateEndpointDescriptionAction } from "@/actions/endpoint";

export function EndpointDescriptionEditor({
  appId,
  endpointId,
  initialDescription,
}: {
  appId: string;
  endpointId: string;
  initialDescription: string | null;
}) {
  const [editing, setEditing] = useState(false);
  const [description, setDescription] = useState(initialDescription ?? "");

  const [state, formAction, isPending] = useActionState(
    updateEndpointDescriptionAction.bind(null, { appId, endpointId }),
    {},
  );

  useEffect(() => {
    if (state.success) {
      setEditing(false);
      toast.success("Description updated.");
    }
    if (!state.success && state.message) {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <h3 className="  font-semibold text-muted-foreground">Description</h3>
        {!editing && (
          <Button
            onClick={() => {
              setDescription(initialDescription ?? "");
              setEditing(true);
            }}
            className="text-gray-600 dark:text-gray-300"
            variant={"ghost"}
            aria-label="Edit description"
          >
            <SquarePen className="size-4" />
            Edit
          </Button>
        )}
      </div>

      {!editing ? (
        <div className="rounded-sm border bg-muted/30 px-4 py-3 min-h-20">
          {initialDescription ? (
            <p className="text-sm text-foreground whitespace-pre-wrap">
              {initialDescription}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground/60">No description</p>
          )}
        </div>
      ) : (
        <form action={formAction} className="space-y-5">
          <Textarea
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            autoFocus
            placeholder="An optional description of what this endpoint is used for."
            className="text-sm resize-none rounded-sm mt-3"
          />
          {state.errors?.description && (
            <p className="text-xs text-destructive">
              {state.errors.description[0]}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              disabled={isPending}
              onClick={() => {
                setDescription(initialDescription ?? "");
                setEditing(false);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" className="px-5" disabled={isPending}>
              Save
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
