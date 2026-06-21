import React from "react";
import { EndpointForm } from "./EndpointForm";
import { prisma } from "@repo/db";
import { requireUser } from "@/lib/auth";

const CreateEndpointPage = async ({
  params,
}: {
  params: Promise<{ appId: string }>;
}) => {
  const { appId } = await params;
  const user = await requireUser();
  const eventTypes = await prisma.eventType.findMany({
    where: { ownerId: user.id },
    select: { id: true, name: true, description: true },
  });
  return (
    <div className="p-5">
      <EndpointForm appId={appId} eventTypes={eventTypes} />
    </div>
  );
};

export default CreateEndpointPage;
