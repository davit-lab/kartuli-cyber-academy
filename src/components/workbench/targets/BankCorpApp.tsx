import { ArrowRight, Bug, ChevronRight, Lock, ShieldCheck, Wallet } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { HttpExchange } from "@/lib/targetEngine";
import { bankLogin, pageResponse } from "@/lib/targetEngine";
import type { MiniAppProps } from "../shared";

export const BankCorpApp = ({ target, path, onNavigate, onExchange, onFlag }: MiniAppProps) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [queryDebug, setQueryDebug] = useState(true);
  const [result, setResult] = useState<HttpExchange | null>(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [transfer, setTransfer] = useState("");

  const sql = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = bankLogin(target, username, password);
    onExchange(next);
    if (next.flag) onFlag(next.flag);
    setResult(next);
    if (next.status === 200) setLoggedIn(true);
  };

  if (path === "/robots.txt" || path === "/source") {
    return <pre className="code-block whitespace-pre-wrap">{pageResponse(target, path)}</pre>;
  }

  if (loggedIn) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-success/40 bg-success/10 px-4 py-3">
          <div className="flex items-center gap-2 font-black text-success">
            <ShieldCheck className="h-5 w-5" /> Administrator · წვდომა მიღებულია
          </div>
          <button
            type="button"
            onClick={() => setLoggedIn(false)}
            className="btn3d !px-3 !py-1.5 !text-xs"
          >
            გასვლა
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {target.users.map((user) => (
            <div key={user.username} className="card3d !bg-card p-3">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                {user.role}
              </p>
              <p className="mt-1 font-mono text-sm font-black">{user.username}</p>
              <p className="mt-1 flex items-center gap-1 text-lg font-black text-success">
                <Wallet className="h-4 w-4" /> {user.balance}
              </p>
            </div>
          ))}
        </div>
        <div className="card3d !bg-card p-4">
          <h3 className="font-black">გადარიცხვის კონტროლი</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              className="field max-w-xs font-mono text-xs"
              value={transfer}
              onChange={(e) => setTransfer(e.target.value)}
              placeholder="ანგარიში / თანხა"
            />
            <button type="button" className="btn3d btn-primary" onClick={() => setTransfer("")}>
              გადარიცხვის სიმულაცია
            </button>
          </div>
        </div>
        {result?.flag ? (
          <div className="rounded-xl border-2 border-warning/40 bg-warning/10 p-4">
            <p className="text-xs font-black uppercase tracking-widest text-warning">
              სააუდიტო ჩანაწერი
            </p>
            <p className="mt-2 break-words font-mono text-sm font-black text-warning">
              {result.flag}
            </p>
          </div>
        ) : null}
        {result ? (
          <pre className="code-block max-h-52 overflow-auto whitespace-pre-wrap">
            {result.response}
          </pre>
        ) : null}
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="card3d !bg-card p-4">
        <div className="mb-4 flex items-center gap-2">
          <Lock className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-black">პორტალში შესვლა</h3>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="mb-1 block text-[11px] font-black uppercase tracking-wider text-muted-foreground">
              მომხმარებლის სახელი
            </label>
            <input
              className="field font-mono"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-black uppercase tracking-wider text-muted-foreground">
              პაროლი
            </label>
            <input
              type="password"
              className="field font-mono"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="' OR '1'='1"
            />
          </div>
          <button type="submit" className="btn3d btn-primary btn-block">
            <ArrowRight className="mr-2 inline h-4 w-4" /> შესვლა
          </button>
        </form>
        <button
          type="button"
          onClick={() => onNavigate("/api/transactions")}
          className="mt-3 text-xs font-bold text-primary hover:underline"
        >
          დავიწყებული პაროლი / ტრანზაქციების API →
        </button>
      </div>
      <div className="space-y-3">
        <div className="rounded-xl border-2 border-border bg-background p-3">
          <button
            type="button"
            onClick={() => setQueryDebug((v) => !v)}
            className="flex w-full items-center justify-between text-xs font-black uppercase tracking-widest"
          >
            <span className="flex items-center gap-2">
              <Bug className="h-4 w-4 text-primary" /> Query Debugger
            </span>
            <ChevronRight
              className={`h-4 w-4 transition-transform ${queryDebug ? "rotate-90" : ""}`}
            />
          </button>
          {queryDebug ? (
            <pre className="code-block mt-3 whitespace-pre-wrap !text-[10px]">{sql}</pre>
          ) : null}
        </div>
        <div className="rounded-xl border-2 border-border bg-background p-3 text-sm">
          <p className="font-black">საბანკო პორტალი</p>
          <p className="mt-1 text-xs text-muted-foreground">
            სერვერი აგებს SQL-ს შეყვანილი მონაცემებისგან. დააკვირდი Query Debugger-ს და Page
            Source-ს.
          </p>
        </div>
        {result ? (
          <div className="rounded-xl border-2 border-border bg-background p-3">
            <p
              className={`mb-2 text-xs font-black ${result.status === 200 ? "text-success" : "text-destructive"}`}
            >
              HTTP {result.status} · {result.path}
            </p>
            <pre className="max-h-52 overflow-auto whitespace-pre-wrap font-mono text-[11px]">
              {result.response}
            </pre>
          </div>
        ) : null}
      </div>
    </div>
  );
};
