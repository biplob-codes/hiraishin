"use client";
import UserAvatar from "@/components/UserAvatar";
import UserBadge from "@/components/UserBadge";
import { signOut } from "@/lib/auth-client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";
import { User } from "better-auth";
import { LogOut, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";

interface Props {
  user: User;
}

export function SidebarUserProfile({ user }: Props) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  return (
    <div className="border-t border-border px-3 py-3">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex w-full items-center gap-2.5 rounded-sm px-2 py-2 text-left text-sm focus:outline-none cursor-pointer">
            <UserBadge user={user} />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          className="w-56 rounded-sm"
          align="end"
          side="top"
          sideOffset={8}
        >
          <div className="py-2 flex items-center gap-2">
            <UserAvatar user={user} />
            <p className="text-sm font-medium text-foreground">{user.name}</p>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="gap-2 cursor-pointer text-sm py-2"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            className="gap-2 cursor-pointer py-2"
            onClick={() =>
              signOut({ fetchOptions: { onSuccess: () => router.push("/") } })
            }
          >
            <LogOut className="h-3.5 w-3.5" />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
