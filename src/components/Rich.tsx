import { AlertTriangle, Info, Lightbulb } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { Block } from "@/data/types";

export function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("`") && p.endsWith("`") && p.length > 2)
          return (
            <code
              key={i}
              className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[0.88em] font-semibold text-primary"
            >
              {p.slice(1, -1)}
            </code>
          );
        if (p.startsWith("**") && p.endsWith("**"))
          return (
            <strong key={i} className="font-black text-foreground">
              {p.slice(2, -2)}
            </strong>
          );
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

function Callout({
  tone,
  icon,
  children,
}: {
  tone: "tip" | "warn" | "info";
  icon: ReactNode;
  children: ReactNode;
}) {
  const styles = {
    tip: "border-success bg-success/10",
    warn: "border-warning bg-warning/10",
    info: "border-primary bg-primary/10",
  }[tone];
  const label = { tip: "რჩევა", warn: "ყურადღება", info: "ინფო" }[tone];
  return (
    <div className={`my-5 flex gap-3 rounded-2xl border-2 p-4 ${styles}`}>
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div>
        <div className="mb-1 text-xs font-black uppercase tracking-widest text-muted-foreground">
          {label}
        </div>
        <div className="leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

function Diagram({
  title,
  steps,
}: {
  title: string;
  steps: { id: string; label: string; title: string; text: string }[];
}) {
  const [active, setActive] = useState(0);
  const step = steps[active] ?? steps[0];
  return (
    <div className="my-5 rounded-2xl border-2 border-border bg-card p-4 shadow-[0_4px_0_var(--border)]">
      <div className="mb-3 text-xs font-black uppercase tracking-widest text-muted-foreground">
        {title}
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {steps.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setActive(i)}
            className={`rounded-full border-2 px-3 py-1.5 text-xs font-black transition-colors ${i === active ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary"}`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s.id} className="flex flex-1 items-center gap-2">
            <span
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 font-mono text-xs font-black ${i === active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary"}`}
            >
              {i + 1}
            </span>
            {i < steps.length - 1 && <span className="h-0.5 flex-1 bg-border" />}
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-xl border-2 border-primary/30 bg-primary/5 p-4">
        <div className="font-black text-primary">{step?.title}</div>
        <p className="mt-1 text-sm leading-relaxed text-foreground/85">
          <Inline text={step?.text ?? ""} />
        </p>
      </div>
    </div>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="text-[1.02rem] leading-[1.75] text-foreground/90">
      {blocks.map((bl, i) => {
        switch (bl.t) {
          case "h":
            return (
              <h3 key={i} className="mb-2 mt-8 text-xl text-foreground">
                {bl.x}
              </h3>
            );
          case "p":
            return (
              <p key={i} className="my-3">
                <Inline text={bl.x} />
              </p>
            );
          case "ul":
            return (
              <ul key={i} className="my-3 space-y-2">
                {bl.items.map((it, j) => (
                  <li key={j} className="flex gap-3">
                    <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    <span>
                      <Inline text={it} />
                    </span>
                  </li>
                ))}
              </ul>
            );
          case "code":
            return (
              <pre
                key={i}
                className="term-scroll my-4 overflow-x-auto rounded-2xl border-2 border-border bg-terminal p-4 font-mono text-[0.85rem] leading-relaxed text-terminal-foreground"
              >
                {bl.x}
              </pre>
            );
          case "tip":
            return (
              <Callout key={i} tone="tip" icon={<Lightbulb className="h-5 w-5 text-success" />}>
                <Inline text={bl.x} />
              </Callout>
            );
          case "warn":
            return (
              <Callout
                key={i}
                tone="warn"
                icon={<AlertTriangle className="h-5 w-5 text-warning" />}
              >
                <Inline text={bl.x} />
              </Callout>
            );
          case "info":
            return (
              <Callout key={i} tone="info" icon={<Info className="h-5 w-5 text-primary" />}>
                <Inline text={bl.x} />
              </Callout>
            );
          case "diagram":
            return <Diagram key={i} title={bl.title} steps={bl.steps} />;
        }
      })}
    </div>
  );
}
