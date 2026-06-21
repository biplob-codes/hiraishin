import { requireUser } from "@/lib/auth";
import { prisma } from "@repo/db";
import { Button } from "@repo/ui/components/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import React from "react";
import EventTypesTable from "./EventTypesTable";

const EvenTypesPage = async () => {
  const user = await requireUser();
  const events = await prisma.eventType.findMany({
    where: { ownerId: user.id },
  });
  return (
    <div className="p-5">
      <div className="flex justify-between items-center mb-3">
        <h1 className="text-lg font-semibold mb-4 text-muted-foreground">
          Event Types
        </h1>
        <Link href={"/dashboard/event-types/create"}>
          <Button>
            <Plus /> Add Event Type
          </Button>
        </Link>
      </div>
      <div className="mb-6">
        <p className="mt-1  text-muted-foreground">
          Event types define the specific occurrences your application can
          notify endpoints about — like{" "}
          <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
            invoice.paid
          </code>{" "}
          or{" "}
          <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
            invoice.created
          </code>
          . When something happens in your system, you&apos;ll trigger the
          matching event type, and Hiraishin delivers it as a signed webhook to
          every endpoint subscribed to it.
        </p>
      </div>
      <EventTypesTable eventTypes={events} />
    </div>
  );
};

export default EvenTypesPage;
