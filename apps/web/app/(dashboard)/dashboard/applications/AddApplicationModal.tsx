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
import { useState, useTransition } from "react";

export function AddApplicationModal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [serverError, setServerError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleOpenChange(next: boolean) {
    if (isPending) return; // block close while submitting
    setOpen(next);
    if (!next) resetState();
  }

  function resetState() {
    setName("");
    setError("");
    setServerError("");
  }

  function validate(): boolean {
    if (!name.trim()) {
      setError("Application name is required.");
      return false;
    }
    setError("");
    return true;
  }

  function handleCreate() {
    if (!validate()) return;

    setServerError("");
    startTransition(async () => {
      const result = await createApplication(name.trim());

      if (result.success) {
        setOpen(false);
        resetState();
        router.refresh();
      } else {
        setServerError(result.error);
      }
    });
  }

  return (
    <>
      {/* Trigger */}
      <Button onClick={() => setOpen(true)}>
        <Plus />
        Add Application
      </Button>

      {/* Modal */}
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent
          showCloseButton={false}
          className="sm:max-w-lg rounded-sm "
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

          <div className="mt-2 space-y-3">
            <Label htmlFor="app-name">Name</Label>
            <Input
              id="app-name"
              placeholder="e.g. My Customer's App"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              disabled={isPending}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              aria-invalid={!!error}
              className={"rounded-sm focus:ring-0"}
            />
            {error && <p className="text-[0.8rem] text-destructive">{error}</p>}
            {serverError && (
              <p className="text-[0.8rem] text-destructive">{serverError}</p>
            )}
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <Button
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
              onClick={handleCreate}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
