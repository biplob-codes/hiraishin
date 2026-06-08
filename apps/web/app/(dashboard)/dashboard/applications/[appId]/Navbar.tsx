"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavbarProps {
  appName: string;
  appId: string;
}

export function Navbar({ appName, appId }: NavbarProps) {
  const pathname = usePathname();
  const navLinks = [
    { label: "Endpoints", href: `/dashboard/applications/${appId}/endpoints` },
    {
      label: "Event Catalog",
      href: `/dashboard/applications/${appId}/event-types`,
    },
    { label: "Logs", href: `/dashboard/applications/${appId}/logs` },
  ];
  return (
    <header className=" w-full border-b border-border bg-background flex items-center h-14 gap-6 px-3">
      <nav className="flex items-center gap-1">
        {navLinks.map(({ label, href }) => {
          const isActive = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors ${
                isActive
                  ? "  text-accent-foreground font-medium"
                  : "text-muted-foreground hover:text-foreground hover:text-foreground"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <span className=" text-foreground">{appName}</span>
      </div>
    </header>
  );
}
