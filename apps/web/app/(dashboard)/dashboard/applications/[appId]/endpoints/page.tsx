import { Button } from "@repo/ui/components/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import React from "react";

const EndpointPage = async ({
  params,
}: {
  params: Promise<{ appId: string }>;
}) => {
  const { appId } = await params;
  return (
    <div className="p-5">
      <div className="flex justify-between items-center">
        <h1>Endpoints</h1>
        <Link href={`/dashboard/applications/${appId}/endpoints/create`}>
          <Button variant="outline">
            <Plus />
            Create Endpoint
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default EndpointPage;
