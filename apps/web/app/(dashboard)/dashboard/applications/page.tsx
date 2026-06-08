import { requireUser } from "@/lib/auth";
import { prisma } from "@repo/db";
import { AddApplicationModal } from "./AddApplicationModal";
import { ApplicationsTable } from "./ApplicationTable";

const ApplicationsPage = async () => {
  const user = await requireUser();
  const applications = await prisma.application.findMany({
    where: { ownerId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-lg font-semibold mb-4 text-muted-foreground">
          Applications
        </h1>
        <AddApplicationModal />
      </div>
      <ApplicationsTable applications={applications} />
    </div>
  );
};

export default ApplicationsPage;
