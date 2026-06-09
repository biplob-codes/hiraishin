"use client";
import { createApplication } from "@/actions/application";
import { Button } from "@repo/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/dialog";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import SubmitButton from "@repo/ui/components/SubmitButton";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";

export function AddApplicationModal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(createApplication, {});

  useEffect(() => {
    if (state.success) {
      setOpen(false);
      router.refresh();
    }
    if (!state.success && state.message) toast.error(state.message);
  }, [state]);

  function handleOpenChange(next: boolean) {
    if (isPending) return;
    setOpen(next);
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus />
        Add Application
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent
          showCloseButton={false}
          className="sm:max-w-lg rounded-sm"
        >
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              New Application
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              An Application defines where your messages are sent. Usually
              you'll want one Application for each of your customers.
            </DialogDescription>
          </DialogHeader>

          <form action={formAction}>
            <div className="mt-2 space-y-3">
              <Label htmlFor="app-name">Name</Label>
              <Input
                id="app-name"
                name="name"
                placeholder="e.g. My Customer's App"
                disabled={isPending}
                aria-invalid={!!state.errors?.name}
                className="rounded-sm focus:ring-0"
              />
              {state.errors?.name && (
                <p className="text-[0.8rem] text-destructive">
                  {state.errors.name[0]}
                </p>
              )}
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <SubmitButton
                title="Create Application"
                isPending={isPending}
                pendingTitle="Creating Application..."
              />
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
