import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/table";

export interface EventType {
  id: string;
  name: string;
  description?: string | null;
}

interface EventTypesTableProps {
  eventTypes: EventType[];
}

/** Splits "invoice.paid" into { group: "invoice", suffix: "paid" }. */
function splitEventName(name: string) {
  const idx = name.indexOf(".");
  if (idx === -1) return { group: name, suffix: null as string | null };
  return { group: name.slice(0, idx), suffix: name.slice(idx + 1) };
}

function groupEventTypes(eventTypes: EventType[]) {
  const groups = new Map<string, EventType[]>();
  for (const et of eventTypes) {
    const { group } = splitEventName(et.name);
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group)!.push(et);
  }
  return Array.from(groups.entries()).sort((a, b) => a[0].localeCompare(b[0]));
}

export function EventTypesTable({ eventTypes }: EventTypesTableProps) {
  const grouped = groupEventTypes(eventTypes);

  return (
    <div className="w-full rounded-md border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-56">Name</TableHead>
            <TableHead>Description</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {grouped.map(([group, items]) => (
            <React.Fragment key={group}>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableCell
                  colSpan={2}
                  className="py-1 text-sm  text-semibold font-medium uppercase  text-muted-foreground"
                >
                  {group}
                </TableCell>
              </TableRow>
              {items.map((eventType) => {
                const { group: g, suffix } = splitEventName(eventType.name);
                return (
                  <TableRow key={eventType.id} className="py-2">
                    <TableCell className="font-mono text-sm">
                      <span className="text-muted-foreground">{g}</span>
                      {suffix && (
                        <>
                          <span className="text-muted-foreground">.</span>
                          <span className="font-medium text-foreground">
                            {suffix}
                          </span>
                        </>
                      )}
                    </TableCell>
                    <TableCell className="max-w-md truncate text-sm text-muted-foreground">
                      {eventType.description || (
                        <span className="italic text-muted-foreground/60">
                          No description
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </React.Fragment>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default EventTypesTable;
