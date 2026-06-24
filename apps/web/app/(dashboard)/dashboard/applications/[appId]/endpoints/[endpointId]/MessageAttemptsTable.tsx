"use client";

import { useMemo, useState } from "react";

import { formattedDate } from "@/utils/date-time";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/table";
import { cn } from "@repo/ui/lib/utils";

import { WebhookStatusBadge } from "@/components/WebhookStatusBadge";
import { usePathname, useRouter } from "next/navigation";

type WebhookDeliveryStatus =
  | "PENDING"
  | "RETRYING"
  | "SUCCEEDED"
  | "FAILED"
  | "CANCELLED";

export interface MessageAttempt {
  id: string;
  status: WebhookDeliveryStatus;
  eventType: string;
  endpointUrl: string;
  createdAt: Date;
}

interface MessageAttemptsTableProps {
  attempts: MessageAttempt[];
}

type FilterTab = "ALL" | WebhookDeliveryStatus;

const FILTER_TABS: { label: string; value: FilterTab }[] = [
  { label: "All", value: "ALL" },
  { label: "Success", value: "SUCCEEDED" },
  { label: "Failed", value: "FAILED" },
  { label: "Retrying", value: "RETRYING" },
  { label: "Cancelled", value: "CANCELLED" },
];

export function MessageAttemptsTable({ attempts }: MessageAttemptsTableProps) {
  const [activeFilter, setActiveFilter] = useState<FilterTab>("ALL");
  const router = useRouter();
  const pathname = usePathname();

  const filteredAttempts = useMemo(() => {
    if (activeFilter === "ALL") return attempts;
    return attempts.filter((a) => a.status === activeFilter);
  }, [attempts, activeFilter]);

  return (
    <div className="w-full mt-8">
      <div className="flex items-center justify-between mb-5 px-4 py-3">
        <h2 className="text-lg font-semibold text-foreground">
          Message Attempts
        </h2>
        <div className="flex items-center gap-1  rounded-sm border border-border bg-muted p-1">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveFilter(tab.value)}
              className={cn(
                "rounded-sm px-3 py-1 text-xs cursor-pointer font-medium transition-colors",
                activeFilter === tab.value
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow className="border-border hover:bg-transparent">
            <TableHead className="text-xs uppercase tracking-wide text-muted-foreground">
              Status
            </TableHead>
            <TableHead className="text-xs uppercase tracking-wide text-muted-foreground">
              Event Type
            </TableHead>
            <TableHead className="text-xs uppercase tracking-wide text-muted-foreground">
              Message ID
            </TableHead>
            <TableHead className="text-right text-xs uppercase tracking-wide text-muted-foreground">
              Timestamp
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredAttempts.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={4}
                className="h-24 text-center text-sm text-muted-foreground"
              >
                No message attempts found.
              </TableCell>
            </TableRow>
          ) : (
            filteredAttempts.map((attempt) => {
              return (
                <TableRow
                  key={attempt.id}
                  onClick={() =>
                    router.push(`${pathname}/messages/${attempt.id}`)
                  }
                  className="border-border cursor-pointer"
                >
                  <TableCell>
                    <WebhookStatusBadge status={attempt.status} />
                  </TableCell>
                  <TableCell className="font-mono text-sm text-foreground">
                    {attempt.eventType}
                  </TableCell>
                  <TableCell className="max-w-[280px] truncate font-mono text-sm text-muted-foreground">
                    {attempt.id}
                  </TableCell>
                  <TableCell className="text-right text-sm text-muted-foreground">
                    {formattedDate(attempt.createdAt)}
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
