import {
  Bug,
  Check,
  Code2,
  Crosshair,
  Flag,
  Globe2,
  TerminalSquare,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { getTarget } from "@/data/targets";
import type { Lab, Room } from "@/data/types";
import { registerCorrect, solveTask, useProgress } from "@/lib/progress";
import { createGateState, formatRequest, navigate, type HttpExchange } from "@/lib/targetEngine";
import { AttackerTerminal } from "./AttackerTerminal";
import { HttpInspector } from "./HttpInspector";
import { InAppBrowser } from "./InAppBrowser";
import { PageSourceViewer } from "./PageSourceViewer";

type Tab = "browser" | "http" | "source" | "terminal";

const tabs: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: "browser", label: "In-App Browser", icon: Globe2 },
  { id: "http", label: "HTTP Inspector / Repeater", icon: Crosshair },
  { id: "source", label: "Page Source / DevTools", icon: Code2 },
  { id: "terminal", label: "Kali Terminal", icon: TerminalSquare },
];

export const AttackerWorkbench = ({ room, lab }: { room: Room; lab: Lab }) => {
  const target = getTarget(room.targetId)!;
  const p = useProgress();
  const [tab, setTab] = useState<Tab>("browser");
  const [path, setPath] = useState(target.defaultPath);
  const [history, setHistory] = useState<string[]>([target.defaultPath]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [exchanges, setExchanges] = useState<HttpExchange[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [gate, setGate] = useState(createGateState());
  const [raw, setRaw] = useState(
    formatRequest({
      method: "GET",
      path: target.defaultPath,
      headers: { Host: target.domain },
      body: "",
    }),
  );

  const captureFlag = useCallback(
    (flag: string) => {
      const task = lab.tasks.find((t) =>
        t.answer.some((a) => a.toLowerCase() === flag.toLowerCase()),
      );
      if (!task || p.tasks.includes(`${lab.id}:${task.id}`)) return;
      const multiplier = registerCorrect();
      const awarded = Math.round(task.xp * multiplier);
      if (solveTask(lab.id, task.id, awarded)) {
        toast.success(`Flag accepted · +${awarded} XP · ${multiplier}x combo`);
      }
    },
    [lab, p.tasks],
  );

  const log = useCallback(
    (exchange: HttpExchange) => {
      setExchanges((list) => [...list.slice(-24), exchange]);
      setSelectedId(exchange.id);
      if (exchange.flag) captureFlag(exchange.flag);
    },
    [captureFlag],
  );

  const go = useCallback(
    (next: string) => {
      const clean = next.startsWith("/") ? next : `/${next}`;
      if (clean !== path) {
        setHistory((h) => [...h.slice(0, historyIndex + 1), clean]);
        setHistoryIndex((i) => i + 1);
        setPath(clean);
      }
      log(navigate(target, clean));
      setRaw(
        formatRequest({ method: "GET", path: clean, headers: { Host: target.domain }, body: "" }),
      );
    },
    [historyIndex, log, path, target],
  );

  const move = (direction: -1 | 1) => {
    const nextIndex = historyIndex + direction;
    if (nextIndex < 0 || nextIndex >= history.length) return;
    setHistoryIndex(nextIndex);
    const next = history[nextIndex]!;
    setPath(next);
    log(navigate(target, next));
  };

  const browserProps = {
    target,
    path,
    gate,
    onNavigate: go,
    onExchange: log,
    onFlag: () => {},
    onGate: setGate,
    onRepeater: (value: string) => {
      setRaw(value);
      setTab("http");
    },
    canBack: historyIndex > 0,
    canForward: historyIndex < history.length - 1,
    onBack: () => move(-1),
    onForward: () => move(1),
    onRefresh: () => log(navigate(target, path)),
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-1 rounded-xl border-2 border-border bg-secondary p-1.5">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`workbench-tab flex-1 ${tab === t.id ? "workbench-tab-active" : ""}`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "browser" ? <InAppBrowser {...browserProps} /> : null}
      {tab === "http" ? (
        <HttpInspector
          target={target}
          gate={gate}
          exchanges={exchanges}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onExchange={log}
          onGate={setGate}
          raw={raw}
          onRaw={setRaw}
        />
      ) : null}
      {tab === "source" ? <PageSourceViewer target={target} path={path} /> : null}
      {tab === "terminal" ? <AttackerTerminal target={target} path={path} onNavigate={go} /> : null}

      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border-2 border-border bg-card px-3 py-2 text-[11px] font-bold text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Bug className="h-3.5 w-3.5 text-primary" /> {target.kind}
        </span>
        <span className="inline-flex items-center gap-1">
          <Flag className="h-3.5 w-3.5 text-warning" /> {lab.tasks.length} ნაბიჯი
        </span>
        <span className="inline-flex items-center gap-1">
          <Check className="h-3.5 w-3.5 text-success" /> პროგრესი ავტომატურად ინახება
        </span>
      </div>
    </div>
  );
};
