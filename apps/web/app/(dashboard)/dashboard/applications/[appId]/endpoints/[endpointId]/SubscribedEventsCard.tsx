"use client";

import { Button } from "@repo/ui/components/button";
import { PenLine } from "lucide-react";
import { useState } from "react";
import { EditSubscribedEventsModal } from "./EditSubscribedEditModal";

type EventType = {
  id: string;
  name: string;
  description?: string | null;
};

export function SubscribedEventsCard({
  appId,
  endpointId,
  initialSubscribed,
  allEventTypes,
}: {
  appId: string;
  endpointId: string;
  initialSubscribed: EventType[];
  allEventTypes: EventType[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <h3 className="font-medium  text-muted-foreground mb-1">
            Subscribed events
          </h3>
          <Button
            variant={"ghost"}
            onClick={() => setOpen(true)}
            aria-label="Edit subscribed events"
          >
            <PenLine className="size-4" />
          </Button>
        </div>

        {initialSubscribed.length === 0 ? (
          <p className="text-sm text-muted-foreground/60">
            Receiving all events
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {initialSubscribed.map((evt) => (
              <span
                key={evt.id}
                className="text-sm px-2 py-1 rounded-sm bg-muted text-foreground"
              >
                {evt.name}
              </span>
            ))}
          </div>
        )}
      </div>

      <EditSubscribedEventsModal
        open={open}
        onOpenChange={setOpen}
        appId={appId}
        endpointId={endpointId}
        initialSubscribed={initialSubscribed}
        allEventTypes={allEventTypes}
      />
    </>
  );
}
