"use client";

import { Check, Copy, Info, KeyRound, Plus } from "lucide-react";
import { useRef, useState, useTransition } from "react";

import { createApiKeyAction } from "@/actions/api-key";
import { apiKeySchema } from "@/lib/schema";
import { Alert, AlertDescription } from "@repo/ui/components/alert";
import { Button } from "@repo/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@repo/ui/components/dialog";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { toast } from "sonner";
import SubmitButton from "@repo/ui/components/SubmitButton";

type RevealedKey = { name: string; apiKey: string };

export function CreateApiKeyModal() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [revealedKey, setRevealedKey] = useState<RevealedKey | null>(null);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const isRevealed = revealedKey !== null;

  function handleOpenChange(next: boolean) {
    if (!next && isRevealed) return;
    setOpen(next);
    if (!next) resetState();
  }

  function resetState() {
    setName("");
    setFieldError("");
    setRevealedKey(null);
    setCopied(false);
  }

  function handleSubmit() {
    const result = apiKeySchema.safeParse({ name });
    if (!result.success) {
      setFieldError(
        result.error.flatten().fieldErrors.name?.[0] || "Invalid key name",
      );
      inputRef.current?.focus();
      return;
    }

    setFieldError("");
    startTransition(async () => {
      const data = await createApiKeyAction(result.data.name);
      if (!data.success) {
        toast.error(data.message);
        return;
      }
      setRevealedKey({ name: data.name, apiKey: data.apiKey });
    });
  }

  async function handleCopy() {
    if (!revealedKey) return;
    await navigator.clipboard.writeText(revealedKey.apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus />
          Create API Key
        </Button>
      </DialogTrigger>

      <DialogContent
        className="sm:max-w-lg rounded-sm"
        onInteractOutside={(e) => {
          if (isRevealed) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (isRevealed) e.preventDefault();
        }}
        showCloseButton={false}
      >
        {!isRevealed ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-muted-foreground" />
                Create API Key
              </DialogTitle>
              <DialogDescription>
                Give this key a name so you can identify it later in your
                dashboard.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <Label htmlFor="key-name">Key name</Label>
              <Input
                ref={inputRef}
                id="key-name"
                placeholder="e.g. Production webhook key"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldError) setFieldError("");
                }}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                disabled={isPending}
                autoComplete="off"
                maxLength={64}
                aria-describedby={fieldError ? "key-name-error" : undefined}
                className={
                  `rounded-sm focus:ring-0` +
                  (fieldError
                    ? " border-destructive focus-visible:ring-destructive"
                    : "")
                }
              />
              {fieldError && (
                <p id="key-name-error" className="text-sm text-destructive">
                  {fieldError}
                </p>
              )}
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <SubmitButton
                title="Generate Key"
                isPending={isPending}
                pendingTitle="Generating Key..."
                onClick={handleSubmit}
              />
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>API key created</DialogTitle>
            </DialogHeader>

            <Alert className="bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400 [&>svg]:text-blue-500 [&>svg]:top-3.5 rounded-sm">
              <Info className="h-4 w-4" />
              <AlertDescription className="text-blue-600 dark:text-blue-400">
                You will not be able to reveal this key again, so please make
                sure to take note of it now.
              </AlertDescription>
            </Alert>

            <div className="rounded-sm border bg-muted/40 px-4 py-3 space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="font-medium text-foreground">Name:</span>
                <span className="text-muted-foreground">
                  {revealedKey.name}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-medium text-foreground shrink-0">
                  Key:
                </span>
                <code className="font-mono text-xs bg-background border rounded px-2 py-1 truncate flex-1">
                  {revealedKey.apiKey}
                </code>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0"
                  onClick={handleCopy}
                  aria-label="Copy API key"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </div>
            </div>

            <DialogFooter>
              <Button
                onClick={() => {
                  setOpen(false);
                  resetState();
                }}
              >
                Close
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
