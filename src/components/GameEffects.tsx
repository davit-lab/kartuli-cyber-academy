import { Flame, Sparkles, Trophy } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { Mascot } from "./Mascot";

export function ComboBadge({ combo, multiplier }: { combo: number; multiplier: number }) {
  return (
    <div
      className={`anim-combo flex items-center gap-2 rounded-full border-2 px-3 py-1.5 text-sm font-black ${multiplier > 1 ? "border-warning bg-warning/15 text-warning" : "border-border bg-secondary text-muted-foreground"}`}
      aria-live="polite"
    >
      <Flame className={`h-4 w-4 ${multiplier > 1 ? "anim-flame" : ""}`} />
      COMBO x{combo} · {multiplier}x XP
    </div>
  );
}

export function MascotStage({
  mood = "happy",
  line,
  dancing = false,
  size = 96,
}: {
  mood?: "happy" | "sad" | "wow" | "pwned";
  line?: string | undefined;
  dancing?: boolean;
  size?: number;
}) {
  return (
    <div className="flex items-center gap-3">
      <Mascot size={size} mood={mood} className={dancing ? "anim-dance" : "anim-float"} />
      {line && (
        <div className="card3d max-w-xs rounded-2xl px-4 py-3 text-sm font-bold">{line}</div>
      )}
    </div>
  );
}

export function PwnedBanner({ title }: { title: string }) {
  const pieces = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-background/70 backdrop-blur-sm"
      role="status"
      aria-live="assertive"
    >
      <div className="relative text-center">
        {pieces.map((i) => (
          <span
            key={i}
            className={`anim-confetti absolute block h-3 w-2 rounded-sm ${i % 3 === 0 ? "bg-primary" : i % 3 === 1 ? "bg-success" : "bg-warning"}`}
            style={{ left: `${(i - 4) * 18}px`, animationDelay: `${i * 70}ms` }}
          />
        ))}
        <div className="anim-pwned card3d border-success px-8 py-6 shadow-[0_6px_0_var(--success-edge)]">
          <Trophy className="mx-auto mb-2 h-10 w-10 text-warning" />
          <div className="font-mono text-2xl font-black text-success sm:text-4xl">
            SYSTEM PWNED!
          </div>
          <div className="mt-2 text-sm font-black text-muted-foreground">{title}</div>
          <div className="anim-xp mt-3 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 font-black text-primary-foreground">
            <Sparkles className="h-4 w-4" /> FLAG CAPTURED
          </div>
        </div>
      </div>
    </div>
  );
}

export function CrtTerminal({
  children,
  className = "",
  ...props
}: { children: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`crt ${className}`} {...props}>
      {children}
    </div>
  );
}
