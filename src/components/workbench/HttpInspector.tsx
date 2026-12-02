import { Activity, Crosshair, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { formatRequest, repeaterExchange, type HttpExchange } from "@/lib/targetEngine";
import type { InspectorProps } from "./shared";

export const HttpInspector = ({
  target,
  gate,
  exchanges,
  selectedId,
  onSelect,
  onExchange,
  onGate,
  raw,
  onRaw,
}: InspectorProps) => {
  const [sent, setSent] = useState<HttpExchange | null>(null);

  useEffect(() => {
    const selected = exchanges.find((e) => e.id === selectedId);
    if (selected)
      onRaw(
        formatRequest({
          method: selected.method,
          path: selected.path,
          headers: selected.headers,
          body: selected.body,
        }),
      );
  }, [selectedId, exchanges, onRaw]);

  const send = () => {
    const result = repeaterExchange(target, raw, gate);
    onGate(result.gate);
    onExchange(result.exchange);
    setSent(result.exchange);
  };

  return (
    <div className="space-y-4">
      <div className="card3d !bg-card overflow-hidden">
        <div className="flex items-center justify-between border-b-2 border-border bg-secondary px-3 py-2">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest">
            <Activity className="h-4 w-4 text-primary" /> Live HTTP Log
          </div>
          <span className="font-mono text-[10px] text-muted-foreground">
            {exchanges.length} requests
          </span>
        </div>
        <div className="max-h-56 overflow-auto">
          {exchanges.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">
              ჯერ არ არის მოთხოვნები. გადადი ბრაუზერში ან გაგზავნე Repeater-ით.
            </p>
          ) : (
            exchanges.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => onSelect(e.id)}
                className={`grid w-full grid-cols-[3.5rem_1fr_3rem] items-center gap-2 border-b border-border px-3 py-2 text-left font-mono text-[11px] transition-colors hover:bg-accent ${
                  selectedId === e.id ? "bg-primary/10" : ""
                }`}
              >
                <span className="font-black text-primary">{e.method}</span>
                <span className="truncate text-foreground">{e.path}</span>
                <span className={e.status === 200 ? "text-success" : "text-destructive"}>
                  {e.status}
                </span>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="card3d !bg-card p-3">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest">
            <Crosshair className="h-4 w-4 text-primary" /> Repeater
          </div>
          <button type="button" onClick={send} className="btn3d btn-primary !px-3 !py-1.5 !text-xs">
            <Send className="mr-1 inline h-3.5 w-3.5" /> Send
          </button>
        </div>
        <textarea
          value={raw}
          onChange={(e) => onRaw(e.target.value)}
          aria-label="ნედლი HTTP მოთხოვნა"
          spellCheck={false}
          className="code-editor min-h-44 w-full"
        />
        {sent ? (
          <div className="mt-3 rounded-xl border-2 border-border bg-background p-3">
            <p
              className={`mb-2 text-xs font-black ${sent.status === 200 ? "text-success" : "text-destructive"}`}
            >
              HTTP/1.1 {sent.status}
            </p>
            <pre className="whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed">
              {sent.response}
            </pre>
          </div>
        ) : null}
      </div>
    </div>
  );
};
