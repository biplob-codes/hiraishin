"use client";

import { cn } from "@repo/ui/lib/utils";
import { useMemo, useState } from "react";
import {
  DeliveryAttempt,
  DeliveryAttemptCard,
  DeliveryAttemptStatus,
} from "./AttemptCard";

interface WebhookAttemptsProps {
  attempts: DeliveryAttempt[];
}

type FilterValue = "ALL" | DeliveryAttemptStatus;

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "SUCCEEDED", label: "Succeeded" },
  { value: "FAILED", label: "Failed" },
  { value: "TIMEOUT", label: "Timeout" },
  { value: "UNREACHABLE", label: "Unreachable" },
];

export function WebhookAttempts({ attempts }: WebhookAttemptsProps) {
  const [filter, setFilter] = useState<FilterValue>("ALL");

  const filtered = useMemo(() => {
    if (filter === "ALL") return attempts;
    return attempts.filter((a) => a.status === filter);
  }, [attempts, filter]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-foreground">
          Webhook Attempts
        </h2>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center rounded-md border border-border bg-muted/40 p-0.5">
            {FILTERS.map((f) => {
              const active = filter === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setFilter(f.value)}
                  className={cn(
                    "px-3 py-1.5 text-sm font-medium rounded-sm transition-colors whitespace-nowrap",
                    active
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
          No attempts match this filter.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((attempt) => (
            <DeliveryAttemptCard key={attempt.id} attempt={attempt} />
          ))}
        </div>
      )}
    </div>
  );
}
