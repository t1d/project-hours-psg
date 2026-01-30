"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LogOut, Clock, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavProps {
  userName: string;
}

export function Nav({ userName }: NavProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  return (
    <header className="border-b bg-background">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <span className="text-lg font-semibold">PSG Projektstunden</span>
          <nav className="flex items-center gap-1">
            <Link
              href="/erfassung"
              className={cn(
                "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent",
                pathname === "/erfassung" && "bg-accent"
              )}
            >
              <Clock className="h-4 w-4" />
              Stundenerfassung
            </Link>
            <Link
              href="/verwaltung"
              className={cn(
                "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent",
                pathname === "/verwaltung" && "bg-accent"
              )}
            >
              <Settings className="h-4 w-4" />
              Verwaltung
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">{userName}</span>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Abmelden
          </Button>
        </div>
      </div>
    </header>
  );
}
