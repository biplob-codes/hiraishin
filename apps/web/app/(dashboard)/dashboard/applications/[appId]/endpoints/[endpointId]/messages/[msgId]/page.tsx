import { MessageContentViewer } from "@/components/MessageContentViewer";
import { requireUser } from "@/lib/auth";
import { formattedDate } from "@/utils/date-time";
import { prisma } from "@repo/db";
import { Separator } from "@repo/ui/components/separator";
import { notFound } from "next/navigation";
import { WebhookAttempts } from "./WebhookAttempts";

interface Props {
  params: Promise<{
    msgId: string;
  }>;
}
export default async function MessageDetailsPage({ params }: Props) {
  const { msgId } = await params;
  const user = await requireUser();

  const message = await prisma.webhookMessage.findFirst({
    where: {
      id: msgId,
      endpoint: { application: { ownerId: user.id } },
    },
    select: {
      webhook: {
        select: {
          eventType: true,
          payload: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
  });
  if (!message) notFound();
  const attempts = await prisma.deliveryAttempt.findMany({
    where: { messageId: msgId },
  });
  const serialized = attempts.map((a) => ({
    ...a,
    timestamp: a.timestamp.toString(),
  }));
  return (
    <div className=" p-5">
      <div className="grid grid-cols-3 gap-8 mb-7">
        <div className="col-span-2 space-y-4">
          <h1 className="text-xl font-semibold text-foreground">
            {message.webhook.eventType}
          </h1>
          <MessageContentViewer content={message.webhook.payload} />
        </div>

        <div className="col-span-1 space-y-4 ">
          <div>
            <h3 className="font-medium  text-muted-foreground mb-1">
              Creation date
            </h3>
            <p className="text-sm text-foreground">
              {formattedDate(message.webhook.createdAt)}
            </p>
          </div>
          <Separator />
          <div>
            <h3 className="font-medium  text-muted-foreground mb-1">
              Last updated
            </h3>
            <p className="text-sm text-foreground">
              {formattedDate(message.webhook.updatedAt)}
            </p>
          </div>
        </div>
      </div>
      <WebhookAttempts attempts={serialized} />
    </div>
  );
}
