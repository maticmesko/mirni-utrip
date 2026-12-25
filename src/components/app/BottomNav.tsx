import { Link, useLocation } from "@tanstack/react-router";
import { Home, Sparkles, BookOpen, Music, User } from "lucide-react";

const items = [
  { to: "/app", label: "Domov", icon: Home },
  { to: "/app/library", label: "Vaje", icon: Sparkles },
  { to: "/app/journal", label: "Dnevnik", icon: BookOpen },
  { to: "/app/sounds", label: "Zvoki", icon: Music },
  { to: "/app/profile", label: "Profil", icon: User },
] as const;

export function BottomNav() {
  const pathname = useLocation().pathname.replace(/\/+$/, "") || "/";
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80 pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-2xl items-stretch justify-around px-2 py-1.5">
        {items.map((it) => {
          const active = pathname === it.to || (it.to !== "/app" && pathname.startsWith(`${it.to}/`));
          const Icon = it.icon;
          return (
            <Link
              key={it.to}
              to={it.to}
              activeOptions={{ exact: it.to === "/app" }}
              className={`flex min-w-[56px] flex-col items-center gap-0.5 rounded-xl px-3 py-2 text-[11px] font-medium transition-colors ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? "stroke-[2.5]" : ""}`} />
              <span>{it.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
