"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";
import { Button } from "@repo/ui/components/button";
import { MoreHorizontal, Clock, ShieldOff } from "lucide-react";
import { format } from "date-fns";
import { Badge } from "@repo/ui/components/badge";
interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  createdAt: Date;
  expiresAt?: Date | null;
  revokedAt?: Date | null;
  lastUsedAt?: Date | null;
}

interface ApiKeysTableProps {
  apiKeys: ApiKey[];
}

function KeyBadge({ prefix }: { prefix: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
      {prefix}...
    </span>
  );
}

function ExpiryCell({ expiresAt }: { expiresAt?: Date | null }) {
  if (!expiresAt) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
        No expiry
      </span>
    );
  }
  return (
    <span className="text-sm text-muted-foreground tabular-nums">
      {format(new Date(expiresAt), "MMM d, yyyy 'at' HH:mm")}
    </span>
  );
}

export function ApiKeysTable({ apiKeys }: ApiKeysTableProps) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="border-border hover:bg-transparent">
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Name
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Key
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Created At
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Expires At
            </TableHead>
            <TableHead className="w-[50px]" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {apiKeys.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={5}
                className="h-24 text-center text-muted-foreground text-sm"
              >
                No API keys found.
              </TableCell>
            </TableRow>
          ) : (
            apiKeys.map((key) => (
              <TableRow
                key={key.id}
                className="border-border hover:bg-muted/40 transition-colors"
              >
                <TableCell className="font-medium text-sm text-foreground">
                  {key.name}
                </TableCell>
                <TableCell>
                  <KeyBadge prefix={key.prefix} />
                </TableCell>
                <TableCell className="text-sm text-muted-foreground tabular-nums">
                  {format(new Date(key.createdAt), "MMM d, yyyy 'at' h:mm a")}
                </TableCell>
                <TableCell>
                  <ExpiryCell expiresAt={key.expiresAt} />
                </TableCell>
                <TableCell>
                  <DropdownMenu
                    open={openDropdown === key.id}
                    onOpenChange={(open) =>
                      setOpenDropdown(open ? key.id : null)
                    }
                  >
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground data-[state=open]:bg-muted"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem
                        className="gap-2 cursor-pointer"
                        onClick={() => {
                          setOpenDropdown(null);
                          //   onSetExpiry(key.id);
                        }}
                      >
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        Set Expiry
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="gap-2 cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                        disabled={!!key.revokedAt}
                        onClick={() => {
                          setOpenDropdown(null);
                          //   onRevoke(key.id);
                        }}
                      >
                        <ShieldOff className="h-4 w-4" />
                        Revoke Key
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
