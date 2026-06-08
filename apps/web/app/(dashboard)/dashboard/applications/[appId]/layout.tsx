import React, { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { prisma } from "@repo/db";
import { requireUser } from "@/lib/auth";
import { notFound } from "next/navigation";
interface Props {
  children: ReactNode;
  params: Promise<{ appId: string }>;
}
const layout = async ({ params, children }: Props) => {
  const { appId } = await params;
  const user = await requireUser();
  const application = await prisma.application.findUnique({
    where: {
      id: appId,
      ownerId: user.id,
    },
  });
  if (!application) notFound();
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Navbar appName={application.name} appId={application.id} />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
};

export default layout;
