import { Code2, FileCode2, ScrollText } from "lucide-react";
import { useState } from "react";
import type { TargetDefinition } from "@/data/types";
import { pageResponse } from "@/lib/targetEngine";

const tokenClass = (line: string) => {
  const v = line.toLowerCase();
  if (v.includes("<!--") || v.includes("//") || v.includes("/*") || v.trim().startsWith("#")) {
    return "text-muted-foreground";
  }
  if (
    v.includes("flag") ||
    v.includes("secret") ||
    v.includes("password") ||
    v.includes("session")
  ) {
    return "text-warning";
  }
  if (v.includes("select") || v.includes("shell_exec") || v.includes("alert(")) {
    return "text-destructive";
  }
  if (v.includes("def ") || v.includes("function") || v.includes("const ") || v.includes("<?php")) {
    return "text-success";
  }
  if (v.trim().startsWith("<")) return "text-primary";
  return "text-foreground";
};

const CodeView = ({ value }: { value: string }) => (
  <div className="divide-y divide-border/30 font-mono text-[11px] leading-relaxed">
    {value.split("\n").map((line, i) => (
      <div
        key={`${i}-${line.slice(0, 12)}`}
        className="grid grid-cols-[2.5rem_1fr] gap-2 px-2 py-0.5 hover:bg-accent/40"
      >
        <span className="select-none text-right text-muted-foreground/60">{i + 1}</span>
        <span className={`whitespace-pre-wrap break-words ${tokenClass(line)}`}>{line || " "}</span>
      </div>
    ))}
  </div>
);

export const PageSourceViewer = ({ target, path }: { target: TargetDefinition; path: string }) => {
  const [view, setView] = useState<"page" | "source" | "robots">("page");
  const tabs = [
    { id: "page" as const, label: "HTML / DOM", icon: Code2 },
    { id: "source" as const, label: "Server Source", icon: FileCode2 },
    { id: "robots" as const, label: "robots.txt", icon: ScrollText },
  ];
  const value =
    view === "source"
      ? target.source
      : view === "robots"
        ? target.robots
        : pageResponse(target, path);

  return (
    <div className="card3d !bg-card overflow-hidden">
      <div className="flex flex-wrap gap-1 border-b-2 border-border bg-secondary px-2 py-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setView(t.id)}
              className={`workbench-tab ${view === t.id ? "workbench-tab-active" : ""}`}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>
      <div className="max-h-[34rem] overflow-auto bg-background py-2">
        <CodeView value={value} />
      </div>
    </div>
  );
};
