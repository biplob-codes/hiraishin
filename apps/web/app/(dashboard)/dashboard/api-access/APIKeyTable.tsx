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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";
import { Button } from "@repo/ui/components/button";

import { MoreVertical, CalendarClock, Trash2 } from "lucide-react";
import { Badge } from "@repo/ui/components/badge";
export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  createdAt: Date;
  updatedAt: Date;
  lastUsedAt: Date | null;
  expiresAt: Date | null;
  revokedAt: Date | null;
}

interface ApiKeysTableProps {
  apiKeys: ApiKey[];
}

export function ApiKeysTable({ apiKeys }: ApiKeysTableProps) {
  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">
              Name
            </TableHead>
            <TableHead className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">
              Key
            </TableHead>
            <TableHead className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">
              Created At
            </TableHead>
            <TableHead className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">
              Last Used
            </TableHead>
            <TableHead className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">
              Expires At
            </TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {apiKeys.map((apiKey) => (
            <TableRow key={apiKey.id}>
              <TableCell className="font-medium">{apiKey.name}</TableCell>
              <TableCell>
                <code className="rounded-md bg-muted px-2 py-1 text-xs font-mono text-muted-foreground">
                  {apiKey.prefix}...
                </code>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {apiKey.createdAt.toLocaleString()}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {apiKey.lastUsedAt ? (
                  apiKey.lastUsedAt.toLocaleString()
                ) : (
                  <span className="text-muted-foreground/50">Never</span>
                )}
              </TableCell>
              <TableCell>
                {apiKey.revokedAt ? (
                  <Badge
                    variant="secondary"
                    className="text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border-0"
                  >
                    Revoked
                  </Badge>
                ) : apiKey.expiresAt ? (
                  <span className="text-sm text-muted-foreground">
                    {apiKey.expiresAt.toLocaleString()}
                  </span>
                ) : (
                  <Badge
                    variant="secondary"
                    className="text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-0"
                  >
                    No expiry
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      disabled={!!apiKey.revokedAt}
                    >
                      <MoreVertical className="h-4 w-4" />
                      <span className="sr-only">Open menu</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <CalendarClock className="mr-2 h-4 w-4" />
                      Set Expiry
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive focus:text-destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Revoke Key
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
