"use client";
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

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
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
    <div className="rounded-md border border-border bg-card">
      {applications.length === 0 ? (
        <EmptyState />
      ) : (
        <Table>
          <TableHeader className="bg-slate-100 dark:bg-slate-800/60">
            <TableRow className="hover:bg-transparent border-border">
              <TableHead className="text-muted-foreground font-medium h-12 px-6">
                Name
              </TableHead>
              <TableHead className="text-muted-foreground font-medium h-12 px-6">
                ID
              </TableHead>
              <TableHead className="text-muted-foreground font-medium h-12 px-6">
                Created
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
                <TableCell className="font-medium text-foreground py-4 px-6">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-violet-500 shrink-0" />
                    {app.name}
                  </div>
                </TableCell>
                <TableCell className="py-4 px-6">{app.id}</TableCell>
                <TableCell className="text-muted-foreground text-sm py-4 px-6">
                  {formatDate(app.createdAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
