"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@repo/ui/components/dialog";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import SubmitButton from "@repo/ui/components/SubmitButton";
import { useActionState, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { updateEndpointEventsAction } from "@/actions/endpoint";

type EventType = {
  id: string;
  name: string;
  description?: string | null;
};

type EventNode =
  | { kind: "group"; groupName: string; children: EventType[] }
  | { kind: "flat"; event: EventType };

export function EditSubscribedEventsModal({
  open,
  onOpenChange,
  appId,
  endpointId,
  initialSubscribed,
  allEventTypes,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appId: string;
  endpointId: string;
  initialSubscribed: EventType[];
  allEventTypes: EventType[];
}) {
  const [state, formAction, isPending] = useActionState(
    updateEndpointEventsAction.bind(null, { appId, endpointId }),
    {},
  );

  const [selected, setSelected] = useState<Set<string>>(
    new Set(initialSubscribed.map((e) => e.id)),
  );
  const [search, setSearch] = useState("");
  useEffect(() => {
    if (open) {
      setSelected(new Set(initialSubscribed.map((e) => e.id)));
      setSearch("");
    }
  }, [open, initialSubscribed]);

  useEffect(() => {
    if (state.success) {
      toast.success("Subscribed events updated.");
      onOpenChange(false);
    }
    if (!state.success && state.message) {
      toast.error(state.message);
    }
  }, [state]);

  const nodes = useMemo<EventNode[]>(() => {
    const buckets = new Map<string, EventType[]>();
    for (const evt of allEventTypes) {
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
  }, [allEventTypes]);

  const displayNodes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return nodes;

    const out: EventNode[] = [];
    for (const node of nodes) {
      if (node.kind === "flat") {
        if (node.event.name.toLowerCase().includes(q)) out.push(node);
        continue;
      }
      const matching = node.children.filter((c) =>
        c.name.toLowerCase().includes(q),
      );
      if (matching.length === node.children.length) {
        out.push(node);
      } else if (matching.length > 0) {
        for (const m of matching) out.push({ kind: "flat", event: m });
      }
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-sm" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Edit subscribed events</DialogTitle>
        </DialogHeader>

        <form action={formAction} className="space-y-3">
          <Input
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoComplete="off"
            className=" rounded-sm"
          />

          <div className="border rounded-sm max-h-72 overflow-y-auto p-2 space-y-1">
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

          {state.errors?.eventTypeIds && (
            <p className="text-xs text-destructive">
              {state.errors.eventTypeIds[0]}
            </p>
          )}

          <DialogFooter className="pt-3">
            <Button
              type="button"
              variant="outline"
              className="text-muted-foreground"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <SubmitButton
              title="Save changes"
              isPending={isPending}
              pendingTitle="Saving..."
            />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
