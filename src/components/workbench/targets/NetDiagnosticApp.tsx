import { Activity, TerminalSquare } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { HttpExchange } from "@/lib/targetEngine";
import { pageResponse, runPing } from "@/lib/targetEngine";
import type { MiniAppProps } from "../shared";

export const NetDiagnosticApp = ({ target, path, onExchange, onFlag }: MiniAppProps) => {
  const [host, setHost] = useState("8.8.8.8");
  const [result, setResult] = useState<HttpExchange | null>(null);

  const run = (e: FormEvent) => {
    e.preventDefault();
    const next = runPing(target, host);
    onExchange(next);
    if (next.flag) onFlag(next.flag);
    setResult(next);
  };

  if (path === "/robots.txt" || path === "/source" || path === "/status") {
    return <pre className="code-block whitespace-pre-wrap">{pageResponse(target, path)}</pre>;
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="card3d !bg-card p-4">
        <div className="mb-4 flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-black">NetDiagnostic · სერვერის ჯანმრთელობა</h3>
        </div>
        <form onSubmit={run} className="space-y-3">
          <label className="block text-[11px] font-black uppercase tracking-wider text-muted-foreground">
            შეიყვანეთ სერვერის IP მისამართი პინგისთვის
          </label>
          <input
            className="field font-mono"
            value={host}
            onChange={(e) => setHost(e.target.value)}
            placeholder="8.8.8.8"
          />
          <button type="submit" className="btn3d btn-primary btn-block">
            <TerminalSquare className="mr-2 inline h-4 w-4" /> დიაგნოსტიკის გაშვება
          </button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2">
          {["8.8.8.8", "; ls -la /", "127.0.0.1 && cat /var/secret/flag.txt"].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setHost(value)}
              className="btn3d !px-2 !py-1 !text-[10px]"
            >
              {value}
            </button>
          ))}
        </div>
      </div>
      <div className="card3d !bg-card p-4">
        <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">
          სერვერის პასუხი
        </p>
        {result ? (
          <>
            <p
              className={`mt-2 text-xs font-black ${result.status === 200 ? "text-success" : "text-destructive"}`}
            >
              HTTP {result.status} · {result.path}
            </p>
            <pre className="code-block mt-3 max-h-72 overflow-auto whitespace-pre-wrap">
              {result.response}
            </pre>
          </>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            გაუშვი დიაგნოსტიკა და დააკვირდი სისტემურ გამოყვანილს.
          </p>
        )}
      </div>
    </div>
  );
};
