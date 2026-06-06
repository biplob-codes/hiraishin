import { Menu } from "lucide-react";
import { redirect } from "next/navigation";
import React from "react";

import type { Metadata } from "next";
import { getSession } from "@/lib/session";
import { Sidebar } from "@/components/Sidebar";
import { Sheet, SheetContent, SheetTrigger } from "@repo/ui/components/sheet";
import { SidebarBrand } from "@/components/SidebarBrand";
import { SidebarLinks } from "@/components/SidebarLinks";
import { SidebarUserProfile } from "@/components/SidebarUserProfile";
import { Separator } from "@repo/ui/components/separator";

export const metadata: Metadata = {
  title: {
    default: "Hiraishin",
    template: "%s | Hiraishin",
  },
  description: "Reliable webhook delivery infrastructure.",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSession();
  if (!user) redirect("/");

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex">
        <Sidebar />
      </div>

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background px-4 lg:hidden">
          <Sheet>
            <SheetTrigger className="lg:hidden">
              <Menu className="h-5 w-5 text-muted-foreground" />
            </SheetTrigger>
            <SheetContent
              className="flex h-full w-60 shrink-0 flex-col border-r border-border bg-background p-0"
              side="left"
              showCloseButton={false}
            >
              <SidebarBrand />
              <Separator />
              <div className="flex-1 overflow-y-auto">
                <SidebarLinks />
              </div>
              <SidebarUserProfile user={user} />
            </SheetContent>
          </Sheet>
          <span className="text-sm font-semibold text-foreground">
            Hiraishin
          </span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
