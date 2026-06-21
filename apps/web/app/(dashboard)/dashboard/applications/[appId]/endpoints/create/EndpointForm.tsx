"use client";

import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { Textarea } from "@repo/ui/components/textarea";
import { useActionState, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { createEndpointAction } from "@/actions/endpoint";
import { Label } from "@repo/ui/components/label";
import SubmitButton from "@repo/ui/components/SubmitButton";
import { useRouter } from "next/navigation";

type EventType = {
  id: string;
  name: string;
  description?: string | null;
};

// A "node" is either a real group (2+ siblings sharing a prefix) or
// a single flat event with no group at all.
type EventNode =
  | { kind: "group"; groupName: string; children: EventType[] }
  | { kind: "flat"; event: EventType };

export function EndpointForm({
  appId,
  eventTypes,
}: {
  appId: string;
  eventTypes: EventType[];
}) {
  const [state, formAction, isPending] = useActionState(
    createEndpointAction.bind(null, { appId }),
    {},
  );

  const router = useRouter();
  useEffect(() => {
    if (!state.success && state.message) {
      toast.error(state.message);
    }
    if (state.success) {
      router.push(`/dashboard/applications/${appId}/endpoints`);
    }
  }, [state]);

  // Step 1: bucket every event by its prefix (or by its full name if no dot).
  // Step 2: a bucket only becomes a real "group" if it has 2+ members.
  //         A bucket with exactly 1 member is a flat, standalone event.
  const nodes = useMemo<EventNode[]>(() => {
    const buckets = new Map<string, EventType[]>();

    for (const evt of eventTypes) {
      const dotIndex = evt.name.indexOf(".");
      const prefix = dotIndex === -1 ? evt.name : evt.name.slice(0, dotIndex);
      if (!buckets.has(prefix)) buckets.set(prefix, []);
      buckets.get(prefix)!.push(evt);
    }

    const result: EventNode[] = [];
    for (const [prefix, members] of buckets) {
      if (members.length > 1) {
        result.push({ kind: "group", groupName: prefix, children: members });
      } else {
        result.push({ kind: "flat", event: members[0]! });
      }
    }
    return result;
  }, [eventTypes]);

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");

  // Search rule:
  // - flat events: shown if their name matches.
  // - groups: if ALL children match -> show the whole group as normal.
  //           if SOME children match -> show only the matching children,
  //             flattened, with no group header.
  //           if NONE match -> hidden entirely.
  const displayNodes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return nodes;

    type DisplayNode =
      | { kind: "group"; groupName: string; children: EventType[] }
      | { kind: "flat"; event: EventType };

    const out: DisplayNode[] = [];
    for (const node of nodes) {
      if (node.kind === "flat") {
        if (node.event.name.toLowerCase().includes(q)) {
          out.push(node);
        }
        continue;
      }
      const matching = node.children.filter((c) =>
        c.name.toLowerCase().includes(q),
      );
      if (matching.length === node.children.length) {
        // every child matches -> show the full group, unchanged
        out.push(node);
      } else if (matching.length > 0) {
        // partial match -> show just the matches, no group header,
        // each as its own flat row
        for (const m of matching) out.push({ kind: "flat", event: m });
      }
      // matching.length === 0 -> omit entirely
    }
    return out;
  }, [nodes, search]);

  function toggleEvent(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleGroup(children: EventType[]) {
    const allSelected = children.every((c) => selected.has(c.id));
    setSelected((prev) => {
      const next = new Set(prev);
      children.forEach((c) =>
        allSelected ? next.delete(c.id) : next.add(c.id),
      );
      return next;
    });
  }

  function isGroupChecked(children: EventType[]) {
    return children.every((c) => selected.has(c.id));
  }

  return (
    <form action={formAction} className="space-y-0 max-w-2xl">
      <div className="space-y-3 mb-7">
        <Label className="text-sm font-semibold text-foreground">
          Endpoint URL
        </Label>
        <Input
          name="url"
          placeholder="e.g. https://www.example.com/webhook"
          autoComplete="off"
          className="bg-transparent! placeholder:text-muted-foreground/50 focus-visible:ring-indigo-500/30 rounded-sm h-10 text-base!"
          aria-invalid={!!state.errors?.url}
        />
        {state.errors?.url && (
          <p className="text-xs text-destructive mt-1">{state.errors.url[0]}</p>
        )}
      </div>

      <div className="space-y-3 mb-7">
        <Label className="text-sm font-semibold text-foreground">
          Description{" "}
          <span className="text-muted-foreground font-normal">(optional)</span>
        </Label>
        <Textarea
          name="description"
          placeholder="An optional description of what this endpoint is used for."
          rows={7}
          className="bg-transparent! placeholder:text-muted-foreground/50 focus-visible:ring-indigo-500/30 min-h-22 text-base!"
          aria-invalid={!!state.errors?.description}
        />
        {state.errors?.description && (
          <p className="text-xs text-destructive mt-1">
            {state.errors.description[0]}
          </p>
        )}
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-semibold text-foreground">
          Subscribe to events
        </Label>

        <Input
          placeholder="Search events..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          autoComplete="off"
          className="bg-transparent! placeholder:text-muted-foreground/50 focus-visible:ring-indigo-500/30 rounded-sm h-9 text-sm!"
        />

        <div className="border rounded-sm max-h-64 overflow-y-auto p-2 space-y-1">
          {displayNodes.length === 0 && (
            <p className="text-sm text-muted-foreground px-2 py-4 text-center">
              No events found.
            </p>
          )}
          {displayNodes.map((node) =>
            node.kind === "flat" ? (
              <label
                key={node.event.id}
                className="flex items-center gap-2 px-2 py-1.5 rounded-sm hover:bg-muted/50 cursor-pointer text-sm"
              >
                <input
                  type="checkbox"
                  name="eventTypeIds"
                  value={node.event.id}
                  checked={selected.has(node.event.id)}
                  onChange={() => toggleEvent(node.event.id)}
                  className="accent-indigo-500"
                />
                {node.event.name}
              </label>
            ) : (
              <div key={node.groupName}>
                <label className="flex items-center gap-2 px-2 py-1.5 rounded-sm hover:bg-muted/50 cursor-pointer text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={isGroupChecked(node.children)}
                    onChange={() => toggleGroup(node.children)}
                    className="accent-indigo-500"
                  />
                  {node.groupName}
                </label>
                {node.children.map((child) => (
                  <label
                    key={child.id}
                    className="flex items-center gap-2 px-2 py-1.5 pl-8 rounded-sm hover:bg-muted/50 cursor-pointer text-sm"
                  >
                    <input
                      type="checkbox"
                      name="eventTypeIds"
                      value={child.id}
                      checked={selected.has(child.id)}
                      onChange={() => toggleEvent(child.id)}
                      className="accent-indigo-500"
                    />
                    {child.name}
                  </label>
                ))}
              </div>
            ),
          )}
        </div>

        <p className="text-xs text-muted-foreground">
          {selected.size === 0
            ? "Receiving all events. Select from the above list to filter."
            : `${selected.size} event${selected.size === 1 ? "" : "s"} selected.`}
        </p>
      </div>

      <div className="flex items-center justify-end gap-2 mt-5">
        <Button
          type="button"
          variant="outline"
          className="text-muted-foreground"
        >
          Cancel
        </Button>
        <SubmitButton
          title="Create Endpoint"
          isPending={isPending}
          pendingTitle="Creating Endpoint..."
        />
      </div>
    </form>
  );
}
