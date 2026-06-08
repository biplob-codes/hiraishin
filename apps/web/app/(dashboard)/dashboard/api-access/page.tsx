import { requireUser } from "@/lib/auth";
import { prisma } from "@repo/db";
import { CreateApiKeyModal } from "./APIKeyModal";
import { ApiKeysTable } from "./APIKeyTable";

const APIAccessPage = async () => {
  const user = await requireUser();
  const apis = await prisma.apiKey.findMany({
    where: { ownerId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-lg font-semibold mb-4 text-muted-foreground">
          API Access
        </h1>
        <CreateApiKeyModal />
      </div>
      <ApiKeysTable apiKeys={apis} />
    </div>
  );
};

export default APIAccessPage;
