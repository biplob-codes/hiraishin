import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { SidebarBrand } from "./SidebarBrand";
import { Separator } from "@repo/ui/components/separator";
import { SidebarLinks } from "./SidebarLinks";
import { SidebarUserProfile } from "./SidebarUserProfile";

export async function Sidebar() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-border bg-background">
      <SidebarBrand />
      <Separator />
      <div className="flex-1 overflow-y-auto">
        <SidebarLinks />
      </div>
      <SidebarUserProfile user={session} />
    </aside>
  );
}
