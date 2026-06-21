"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  AppWindow,
  Code,
  AlignHorizontalDistributeCenter,
} from "lucide-react";
import { cn } from "@repo/ui/lib/utils";

const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/applications", label: "Applications", icon: AppWindow },
  { href: "/dashboard/api-access", label: "API Access", icon: Code },
  {
    href: "/dashboard/event-types",
    label: "Event Types",
    icon: AlignHorizontalDistributeCenter,
  },
];

export function SidebarLinks() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-0.5 px-3 py-1 md:py-2">
      {links.map(({ href, label, icon: Icon }) => {
        const isActive =
          href === "/dashboard"
            ? pathname === href
            : pathname === href || pathname.startsWith(href + "/");

        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-2.5 rounded px-2 py-1.5 text-sm transition-colors mb-1",
              isActive
                ? "text-indigo-600 font-semibold"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
