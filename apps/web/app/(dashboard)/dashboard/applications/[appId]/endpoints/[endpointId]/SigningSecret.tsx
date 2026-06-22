"use client";

import { getEndpointSecretAction } from "@/actions/endpoint";
import { Button } from "@repo/ui/components/button";
import { Check, Copy, Eye } from "lucide-react";
import { useState } from "react";

export function SigningSecret({ endpointId }: { endpointId: string }) {
  const [secret, setSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleToggleReveal() {
    if (secret) {
      setSecret(null);
      setCopied(false);
      return;
    }

    setLoading(true);
    setError(null);
    const result = await getEndpointSecretAction({}, endpointId);
    setLoading(false);

    if (!result.success || !result.secret) {
      setError(result.message ?? "Failed to load secret");
      return;
    }

    setSecret(result.secret);
  }

  async function handleCopy() {
    if (!secret) return;
    await navigator.clipboard.writeText(secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const masked = "•".repeat(24);

  return (
    <div>
      <h3 className="font-semibold text-muted-foreground mb-1">
        Signing secret
      </h3>

      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-sm break-all">
          {loading ? "Loading..." : (secret ?? masked)}
        </p>

        <Button
          onClick={secret ? handleCopy : handleToggleReveal}
          disabled={loading}
          variant={"ghost"}
          className="text-muted-foreground hover:text-foreground shrink-0"
          aria-label={secret ? "Copy secret" : "Reveal secret"}
        >
          {secret ? (
            copied ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )
          ) : (
            <Eye className="h-3.5 w-3.5" />
          )}
        </Button>
      </div>

      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
