import { Lock } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import type { HttpExchange } from "@/lib/targetEngine";
import { adminLogin, getTargetPage, pageResponse } from "@/lib/targetEngine";
import type { MiniAppProps } from "../shared";

const Label = ({ children }: { children: ReactNode }) => (
  <label className="mb-1 block text-[11px] font-black uppercase tracking-wider text-muted-foreground">
    {children}
  </label>
);

const Response = ({ exchange }: { exchange: HttpExchange | null }) => {
  if (!exchange) return null;
  return (
    <div className="mt-4 rounded-xl border-2 border-border bg-background p-3">
      <p
        className={`mb-2 text-xs font-black ${exchange.status === 200 ? "text-success" : "text-destructive"}`}
      >
        HTTP {exchange.status} · {exchange.path}
      </p>
      <pre className="whitespace-pre-wrap break-words font-mono text-[11px]">
        {exchange.response}
      </pre>
    </div>
  );
};

export const AdminGateApp = ({
  target,
  path,
  gate,
  onExchange,
  onFlag,
  onGate,
  onRepeater,
}: MiniAppProps) => {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [dictIndex, setDictIndex] = useState(0);
  const [result, setResult] = useState<HttpExchange | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = adminLogin(target, gate, username, password);
    onGate(next.gate);
    onExchange(next.exchange);
    if (next.exchange.flag) onFlag(next.exchange.flag);
    setResult(next.exchange);
  };

  const sendRepeater = () => {
    onRepeater(
      [
        "POST /login HTTP/1.1",
        `Host: ${target.domain}`,
        "Content-Type: application/x-www-form-urlencoded",
        "X-Forwarded-For: 198.51.100.77",
        "",
        `username=${encodeURIComponent(username)}&password=${encodeURIComponent(password || "Summer2026!")}`,
      ].join("\n"),
    );
  };

  if (path === "/robots.txt" || path === "/source" || path === "/docs") {
    return <pre className="code-block whitespace-pre-wrap">{pageResponse(target, path)}</pre>;
  }

  const page = getTargetPage(target, path);

  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="card3d !bg-card p-4">
        <p className="text-xs font-black uppercase tracking-widest text-primary">
          {page?.title ?? "Admin Gate"}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {page?.lead ?? "დაბლოკილი ადმინისტრატორული პანელი."}
        </p>
        <div className="mt-3 flex items-center gap-2 rounded-lg border-2 border-warning/40 bg-warning/10 px-3 py-2 text-xs font-bold text-warning">
          <Lock className="h-4 w-4" /> Rate limit: {gate.attempts}/3{" "}
          {gate.locked ? "· IP დაბლოკილია" : ""}
        </div>
      </div>
      <div className="card3d !bg-card p-4">
        <div className="mb-4 flex items-center gap-2">
          <Lock className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-black">ადმინის პანელი</h3>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <Label>მომხმარებელი</Label>
            <input
              className="field"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div>
            <Label>პაროლი</Label>
            <input
              type="password"
              className="field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="submit" className="btn3d btn-primary flex-1">
              შესვლა
            </button>
            <button
              type="button"
              className="btn3d !px-3 !py-2 !text-xs"
              onClick={() => {
                setPassword(target.passwords[dictIndex % target.passwords.length] ?? "");
                setDictIndex((i) => i + 1);
              }}
            >
              დიქციონერი
            </button>
            <button type="button" onClick={sendRepeater} className="btn3d !px-3 !py-2 !text-xs">
              Repeater-ში
            </button>
          </div>
        </form>
        <Response exchange={result} />
      </div>
    </div>
  );
};
