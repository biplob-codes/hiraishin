"use client";
import { formattedDate } from "@/utils/date-time";
import { Application } from "@repo/db";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/table";
import { LayoutGrid } from "lucide-react";
import { useRouter } from "next/navigation";

interface ApplicationsTableProps {
  applications: Application[];
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 rounded-full bg-muted p-4">
        <LayoutGrid className="h-6 w-6 text-muted-foreground" />
      </div>
      <p className="text-sm font-medium text-foreground">No applications yet</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Add your first application to get started.
      </p>
    </div>
  );
}

export function ApplicationsTable({ applications }: ApplicationsTableProps) {
  const router = useRouter();
  return (
    <div>
      {applications.length === 0 ? (
        <EmptyState />
      ) : (
        <Table>
          <TableHeader className=" ">
            <TableRow className="hover:bg-transparent uppercase border-border">
              <TableHead className="text-muted-foreground font-medium">
                Name
              </TableHead>
              <TableHead className="text-muted-foreground font-medium">
                ID
              </TableHead>
              <TableHead className="text-muted-foreground font-medium text-right">
                Created At
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applications.map((app) => (
              <TableRow
                key={app.id}
                onClick={() => router.push(`/dashboard/applications/${app.id}`)}
                className="border-border hover:bg-muted/40 transition-colors cursor-pointer"
              >
                <TableCell className="font-medium text-foreground py-3 px-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-violet-500 shrink-0" />
                    {app.name}
                  </div>
                </TableCell>
                <TableCell className="py-3 px-2">{app.id}</TableCell>
                <TableCell className="text-muted-foreground text-sm py-3 px-2 text-right">
                  {formattedDate(app.createdAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
