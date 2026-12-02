import type { AvatarVariant } from "@/data/types";

export function Mascot({
  size = 120,
  mood = "happy",
  variant = "hoodie",
  className = "",
}: {
  size?: number;
  mood?: "happy" | "sad" | "wow" | "pwned";
  variant?: AvatarVariant;
  className?: string;
}) {
  const isPwned = mood === "pwned";
  const showVisor = variant === "visor" || variant === "cyber";
  const showCrown = variant === "admin" || variant === "legend";
  const hoodFill =
    variant === "ghost"
      ? "var(--secondary)"
      : variant === "ninja"
        ? "var(--terminal)"
        : variant === "admin"
          ? "var(--success)"
          : variant === "cyber"
            ? "var(--chart-5)"
            : variant === "legend"
              ? "var(--warning)"
              : "var(--primary)";
  const edgeFill =
    variant === "legend"
      ? "var(--destructive)"
      : variant === "admin"
        ? "var(--success-edge)"
        : variant === "ghost"
          ? "var(--muted-foreground)"
          : "var(--primary-edge)";
  const faceFill = variant === "ghost" ? "var(--background)" : "var(--terminal)";
  const promptFill = variant === "legend" ? "var(--terminal)" : "var(--primary-foreground)";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label="ჰაკი — საიტის პერსონაჟი"
    >
      {/* hood */}
      <path
        d="M60 8C30 8 12 32 12 62c0 30 20 50 48 50s48-20 48-50C108 32 90 8 60 8z"
        fill={hoodFill}
      />
      <path
        d="M60 8C30 8 12 32 12 62c0 30 20 50 48 50s48-20 48-50C108 32 90 8 60 8z"
        fill="none"
        stroke={edgeFill}
        strokeWidth="6"
      />
      {/* face */}
      <ellipse cx="60" cy="64" rx="34" ry="30" fill={faceFill} />
      {/* eyes */}
      {mood === "sad" ? (
        <>
          <path
            d="M40 60l14 4M80 60l-14 4"
            stroke="var(--terminal-foreground)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M46 84q14-8 28 0"
            stroke="var(--terminal-foreground)"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <rect
            x="38"
            y="52"
            width="12"
            height={mood === "wow" || isPwned ? 22 : 16}
            rx="6"
            fill="var(--terminal-foreground)"
          />
          <rect
            x="70"
            y="52"
            width="12"
            height={mood === "wow" || isPwned ? 22 : 16}
            rx="6"
            fill="var(--terminal-foreground)"
          />
          {isPwned ? (
            <>
              <path
                d="M32 48q28-12 56 0l-8 14q-20-6-40 0z"
                fill="var(--terminal-foreground)"
                opacity="0.92"
              />
              <path
                d="M46 80q14 10 28 0"
                stroke="var(--terminal-foreground)"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              />
            </>
          ) : mood === "wow" ? (
            <ellipse cx="60" cy="86" rx="7" ry="8" fill="var(--terminal-foreground)" />
          ) : (
            <path
              d="M46 80q14 10 28 0"
              stroke="var(--terminal-foreground)"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
          )}
        </>
      )}
      {showVisor && (
        <>
          <rect
            x="30"
            y="48"
            width="60"
            height="22"
            rx="11"
            fill="var(--terminal)"
            opacity="0.92"
          />
          <rect
            x="34"
            y="52"
            width="52"
            height="6"
            rx="3"
            fill={variant === "cyber" ? "var(--chart-5)" : "var(--terminal-foreground)"}
          />
          <path
            d="M38 68h44"
            stroke="var(--terminal-foreground)"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.6"
          />
        </>
      )}
      {variant === "ninja" && (
        <path
          d="M26 68q34 18 68 0l-8 22q-26 10-52 0z"
          fill="var(--secondary)"
          stroke="var(--muted-foreground)"
          strokeWidth="2"
        />
      )}
      {showCrown && (
        <path
          d="M36 12l8 10 16-14 16 14 8-10-5 18H41z"
          fill={variant === "legend" ? "var(--success)" : "var(--warning)"}
          stroke="var(--warning)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
      {/* terminal prompt on forehead */}
      <text
        x="60"
        y="34"
        textAnchor="middle"
        fontSize="16"
        fontWeight="900"
        fill={promptFill}
        fontFamily="JetBrains Mono, monospace"
      >
        {">_"}
      </text>
    </svg>
  );
}
