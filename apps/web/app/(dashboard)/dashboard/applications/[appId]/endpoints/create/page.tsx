import React from "react";
import { EndpointForm } from "./EndpointForm";

const CreateEndpointPage = async ({
  params,
}: {
  params: Promise<{ appId: string }>;
}) => {
  const { appId } = await params;
  return (
    <div className="p-5">
      <EndpointForm appId={appId} />
    </div>
  );
};

export default CreateEndpointPage;
