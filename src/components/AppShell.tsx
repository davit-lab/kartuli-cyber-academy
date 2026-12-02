import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  BookText,
  Dumbbell,
  Flame,
  Globe2,
  Home,
  ShoppingBag,
  TerminalSquare,
  Zap,
} from "lucide-react";
import type { ReactNode } from "react";
import { getAvatar } from "@/data/avatars";
import { campaign, rankForXp } from "@/data/story";
import { levelName, levelOf, levelProgress, useProgress } from "@/lib/progress";
import { Mascot } from "./Mascot";

const nav = [
  { to: "/", label: "მთავარი", icon: Home },
  { to: "/theory", label: "თეორია", icon: BookOpen },
  { to: "/practice", label: "პრაქტიკა", icon: TerminalSquare },
  { to: "/web", label: "ვები", icon: Globe2 },
  { to: "/exercises", label: "სავარჯიშო", icon: Dumbbell },
  { to: "/terms", label: "ტერმინები", icon: BookText },
  { to: "/avatars", label: "ავატარები", icon: ShoppingBag },
] as const;

function Stats({ compact = false }: { compact?: boolean }) {
  const p = useProgress();
  return (
    <div className={`flex items-center ${compact ? "gap-3" : "gap-4"} text-sm font-black`}>
      <span className="flex items-center gap-1 text-warning" title="სერია (დღეები)">
        <Flame className="h-5 w-5" /> {p.streak}
      </span>
      <span className="flex items-center gap-1 text-primary" title="XP">
        <Zap className="h-5 w-5" /> {p.xp}
      </span>
      {p.combo > 1 && (
        <span className="flex items-center gap-1 text-success" title="Combo">
          <Flame className="h-5 w-5 anim-flame" /> x{p.combo}
        </span>
      )}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const p = useProgress();
  const avatarVariant = getAvatar(p.avatar)?.variant ?? "hoodie";
  return (
    <div className="min-h-screen lg:pl-64">
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r-2 border-sidebar-border bg-sidebar p-4 lg:flex">
        <Link to="/" className="mb-6 flex items-center gap-2 px-2 pt-2">
          <Mascot size={44} variant={avatarVariant} />
          <span className="text-2xl font-black tracking-tight text-primary">
            ჰაქ<span className="text-foreground">ბოქსი</span>
          </span>
        </Link>
        <nav className="flex flex-1 flex-col gap-1.5">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="flex items-center gap-3 rounded-2xl border-2 border-transparent px-4 py-3 text-sm font-black uppercase tracking-wide text-muted-foreground transition-colors hover:bg-sidebar-accent"
              activeProps={{ className: "!border-primary !bg-primary/15 !text-primary" }}
            >
              <n.icon className="h-6 w-6" />
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="card3d p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">
              დონე {levelOf(p.xp)}
            </span>
            <Stats compact />
          </div>
          <div className="mb-2 text-lg font-black">{levelName(p.xp)}</div>
          <div className="mb-2 font-mono text-xs font-black text-primary">
            {rankForXp(p.xp).codename}
          </div>
          <div className="mb-2 line-clamp-2 text-[0.7rem] text-muted-foreground">
            {campaign.name}
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${levelProgress(p.xp) * 100}%` }}
            />
          </div>
        </div>
      </aside>

      {/* mobile top bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b-2 border-sidebar-border bg-sidebar/95 px-4 py-2 backdrop-blur lg:hidden">
        <Link to="/" className="flex items-center gap-2">
          <Mascot size={34} variant={avatarVariant} />
          <span className="text-lg font-black text-primary">
            ჰაქ<span className="text-foreground">ბოქსი</span>
          </span>
        </Link>
        <Stats />
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 lg:pb-12 lg:pt-10">{children}</main>

      {/* mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-7 border-t-2 border-sidebar-border bg-sidebar lg:hidden">
        {nav.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            activeOptions={{ exact: n.to === "/" }}
            className="flex flex-col items-center gap-0.5 py-2.5 text-[0.62rem] font-black uppercase text-muted-foreground"
            activeProps={{ className: "!text-primary bg-primary/10" }}
          >
            <n.icon className="h-6 w-6" />
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
