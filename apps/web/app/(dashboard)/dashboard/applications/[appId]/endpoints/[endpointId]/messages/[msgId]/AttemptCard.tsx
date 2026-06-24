"use client";

import { useState } from "react";
import { ChevronDown, Copy, Check, RotateCw } from "lucide-react";
import { Badge } from "@repo/ui/components/badge";
import { cn } from "@repo/ui/lib/utils";
import { Button } from "@repo/ui/components/button";
import { JsonViewer } from "@/components/JsonViewer";

export type DeliveryAttemptStatus =
  | "SUCCEEDED"
  | "FAILED"
  | "UNREACHABLE"
  | "TIMEOUT";

export interface DeliveryAttempt {
  id: string;
  messageId: string;
  status: DeliveryAttemptStatus;
  code: number | null;
  response: string | null;
  timestamp: string | number; // BigInt serialized from the server
  signature: string;
  url?: string; // endpoint URL the attempt was sent to, if you have it
  createdAt: string | Date;
}

const STATUS_CONFIG: Record<
  DeliveryAttemptStatus,
  { label: string; badgeClass: string }
> = {
  SUCCEEDED: {
    label: "Succeeded",
    badgeClass:
      "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  },
  FAILED: {
    label: "Failed",
    badgeClass:
      "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30",
  },
  TIMEOUT: {
    label: "Timeout",
    badgeClass:
      "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  },
  UNREACHABLE: {
    label: "Unreachable",
    badgeClass:
      "bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/30",
  },
};

function getHttpStatusLabel(code: number | null) {
  if (code === null) return null;
  if (code >= 200 && code < 300) return `${code} (OK)`;
  if (code === 404) return `${code} (Not Found)`;
  if (code >= 400 && code < 500) return `${code} (Client Error)`;
  if (code >= 500) return `${code} (Server Error)`;
  return `${code}`;
}

function formatTimestamp(ts: string | number) {
  const ms = Number(ts) * 1000;
  return new Date(ms).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      onClick={async (e) => {
        e.stopPropagation();
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="text-muted-foreground hover:text-foreground transition-colors"
      aria-label="Copy"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
    </button>
  );
}

function HeaderRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 px-4 border-b border-border/60 last:border-b-0">
      <span className="text-sm text-muted-foreground font-mono shrink-0">
        {label}
      </span>
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-sm font-mono truncate text-foreground">
          {value}
        </span>
        <CopyButton value={value} />
      </div>
    </div>
  );
}

interface DeliveryAttemptCardProps {
  attempt: DeliveryAttempt;
  onReplay?: (attemptId: string) => void;
  defaultOpen?: boolean;
}

export function DeliveryAttemptCard({
  attempt,
  onReplay,
  defaultOpen = false,
}: DeliveryAttemptCardProps) {
  const [open, setOpen] = useState(defaultOpen);
  const config = STATUS_CONFIG[attempt.status];
  const httpStatusLabel = getHttpStatusLabel(attempt.code);
  const webhookId = `msg_${attempt.messageId}`;

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      {/* Header row */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-4 px-4 py-3 text-left hover:bg-muted/40 transition-colors"
      >
        <ChevronDown
          className={cn(
            "h-4 w-4 text-muted-foreground shrink-0 transition-transform",
            open && "rotate-180",
          )}
        />

        <Badge
          variant="outline"
          className={cn("shrink-0 font-medium", config.badgeClass)}
        >
          {config.label}
        </Badge>

        <span className="text-sm text-muted-foreground truncate flex-1 font-mono">
          {attempt.url ?? webhookId}
        </span>

        <span className="text-sm text-muted-foreground shrink-0 hidden sm:inline">
          {formatTimestamp(attempt.timestamp)}
        </span>

        {onReplay && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              onReplay(attempt.id);
            }}
            aria-label="Replay"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </Button>
        )}
      </button>

      {/* Expanded detail */}
      {open && (
        <div className="border-t border-border">
          <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1 sm:gap-4 border-b border-border/60">
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground pt-0.5">
              HTTP Response
            </span>
            <span className="text-sm font-mono text-foreground">
              {httpStatusLabel ?? "No response received"}
            </span>
          </div>

          <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-1 sm:gap-4 border-b border-border/60">
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground pt-0.5">
              Response
            </span>
            {attempt.response ? (
              <div className="rounded-md bg-muted/40 p-3 overflow-x-auto">
                <JsonViewer content={attempt.response} />
              </div>
            ) : (
              <span className="text-sm font-mono text-muted-foreground">—</span>
            )}
          </div>

          <div>
            <div className="px-4 pt-3 pb-1">
              <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Webhook Headers
              </span>
            </div>
            <HeaderRow label="webhook-id" value={webhookId} />
            <HeaderRow label="webhook-signature" value={attempt.signature} />
            <HeaderRow
              label="webhook-timestamp"
              value={String(attempt.timestamp)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
