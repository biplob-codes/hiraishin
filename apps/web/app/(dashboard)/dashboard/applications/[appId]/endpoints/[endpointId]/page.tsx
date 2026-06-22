import { requireUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import { EndpointDescriptionEditor } from "./DescriptionEditor";
import { EndpointUrlEditor } from "./EndpointUrlEditor";
import { SubscribedEventsCard } from "./SubscribedEventsCard";
import { prisma } from "@repo/db";
import { Separator } from "@repo/ui/components/separator";
import { formattedDate } from "@/utils/date-time";
import { MessageAttemptsTable } from "./MessageAttemptsTable";

export default async function EndpointDetailPage({
  params,
}: {
  params: Promise<{ appId: string; endpointId: string }>;
}) {
  const { appId, endpointId } = await params;
  const user = await requireUser();

  const endpoint = await prisma.endpoint.findUnique({
    where: { id: endpointId, application: { ownerId: user.id, id: appId } },
    include: { events: { include: { event: true } } },
  });
  if (!endpoint) notFound();

  const eventTypes = await prisma.eventType.findMany({
    where: { ownerId: user.id },
    select: { id: true, name: true, description: true },
  });

  const subscribedEvents = endpoint.events.map((e) => e.event);
  const deliveries = await prisma.webhookDelivery.findMany({
    where: {
      endpointId: endpointId,
      webhook: { applicationId: appId },
    },
    select: {
      id: true,
      status: true,
      createdAt: true,
      webhook: {
        select: {
          eventType: true,
        },
      },
      endpoint: {
        select: {
          url: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const attempts = deliveries.map((d) => ({
    id: d.id,
    status: d.status,
    eventType: d.webhook.eventType ?? "unknown",
    endpointUrl: d.endpoint.url,
    createdAt: d.createdAt,
  }));
  return (
    <div className="p-5">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="space-y-4 min-w-0 lg:col-span-2">
          <EndpointUrlEditor
            appId={appId}
            endpointId={endpointId}
            initialUrl={endpoint.url}
          />
          <EndpointDescriptionEditor
            appId={appId}
            endpointId={endpointId}
            initialDescription={endpoint.description}
          />
        </div>

        <div className="space-y-4 ">
          <div>
            <h3 className="font-medium  text-muted-foreground mb-1">
              Creation date
            </h3>
            <p className="text-sm text-foreground">
              {formattedDate(endpoint.createdAt)}
            </p>
          </div>
          <Separator />
          <div>
            <h3 className="font-medium  text-muted-foreground mb-1">
              Last updated
            </h3>
            <p className="text-sm text-foreground">
              {formattedDate(endpoint.updatedAt)}
            </p>
          </div>
          <Separator />
          <SubscribedEventsCard
            appId={appId}
            endpointId={endpointId}
            initialSubscribed={subscribedEvents}
            allEventTypes={eventTypes}
          />
          <Separator />
          <div>
            <h3 className="font-medium  text-muted-foreground mb-1">
              Signing secret
            </h3>
            <p className="text-sm font-mono text-muted-foreground">
              whsec_••••••••••••••••
            </p>
          </div>
        </div>
      </div>
      <MessageAttemptsTable attempts={attempts} />
    </div>
  );
}
