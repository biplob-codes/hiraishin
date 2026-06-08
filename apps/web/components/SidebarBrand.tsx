import { Webhook } from "lucide-react";

export function SidebarBrand() {
  return (
    <div className="flex items-center gap-2.5 px-3   h-14">
      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-indigo-500">
        <Webhook className="h-3.5 w-3.5 text-white" />
      </div>
      <span className="text-sm font-semibold text-foreground tracking-tight">
        Hiraishin Dashboard
      </span>
    </div>
  );
}
