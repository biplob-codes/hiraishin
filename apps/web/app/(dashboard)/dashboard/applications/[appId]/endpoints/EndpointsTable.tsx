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

import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import Link from "next/link";
import { formattedDate } from "@/utils/date-time";

export interface Endpoint {
  id: string;
  url: string;
  description: string | null;
  applicationId: string;
  createdAt: Date;
  updatedAt: Date;
}

interface EndpointsTableProps {
  endpoints: Endpoint[];
}

export function EndpointsTable({ endpoints }: EndpointsTableProps) {
  return (
    <div className=" overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="font-semibold uppercase  text-muted-foreground">
              Endpoint
            </TableHead>
            <TableHead className="font-semibold uppercase  text-muted-foreground">
              Description
            </TableHead>
            <TableHead className="font-semibold uppercase text-muted-foreground text-right">
              Created
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {endpoints.map((endpoint) => (
            <TableRow
              key={endpoint.id}
              className="relative cursor-pointer hover:bg-muted/50 "
            >
              <TableCell className="py-3">
                <Link
                  href={`/dashboard/applications/${endpoint.applicationId}/endpoints/${endpoint.id}`}
                  className="absolute inset-0"
                >
                  <span className="sr-only">View endpoint</span>
                </Link>
                {endpoint.url}
              </TableCell>
              <TableCell className=" text-muted-foreground max-w-sm truncate py-3">
                {endpoint.description ?? (
                  <span className="text-muted-foreground/50">
                    No description
                  </span>
                )}
              </TableCell>
              <TableCell className="text-muted-foreground text-sm text-right py-3">
                {formattedDate(endpoint.createdAt)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
