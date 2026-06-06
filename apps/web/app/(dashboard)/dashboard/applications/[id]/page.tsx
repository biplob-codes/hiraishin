import { prisma } from "@repo/db";
import React from "react";
interface ApplicationDetailsProps {
  params: Promise<{ id: string }>;
}
const ApplicationDetails = async ({ params }: ApplicationDetailsProps) => {
  const { id } = await params;
  const application = await prisma.application.findUnique({
    where: {
      id,
    },
  });
  return <div>ApplicationDetails- {application?.name}</div>;
};

export default ApplicationDetails;
