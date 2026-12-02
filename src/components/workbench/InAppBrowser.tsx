import { ArrowLeft, ArrowRight, Globe2, Lock, RotateCw, ShieldCheck } from "lucide-react";
import { useEffect, useState, type FormEvent, type KeyboardEvent } from "react";
import { getTargetPage } from "@/lib/targetEngine";
import { AdminGateApp } from "./targets/AdminGateApp";
import { BankCorpApp } from "./targets/BankCorpApp";
import { NetDiagnosticApp } from "./targets/NetDiagnosticApp";
import { ShopMartApp } from "./targets/ShopMartApp";
import { SocialPulseApp } from "./targets/SocialPulseApp";
import type { BrowserProps } from "./shared";

const apps = {
  bankcorp: BankCorpApp,
  socialblog: SocialPulseApp,
  shopmart: ShopMartApp,
  netmon: NetDiagnosticApp,
  admingate: AdminGateApp,
} as const;

export const InAppBrowser = (props: BrowserProps) => {
  const { target, path, onNavigate, onBack, onForward, onRefresh, canBack, canForward } = props;
  const [url, setUrl] = useState(`${target.domain}${path}`);
  const [loaded, setLoaded] = useState(true);

  useEffect(() => {
    setUrl(`${target.domain}${path}`);
    setLoaded(true);
    const timer = window.setTimeout(() => setLoaded(false), 700);
    return () => window.clearTimeout(timer);
  }, [target.domain, path]);

  const enter = (e: KeyboardEvent<HTMLInputElement> | FormEvent) => {
    e.preventDefault();
    let next = url.trim();
    next = next.replace(`http://${target.domain}`, "").replace(`https://${target.domain}`, "");
    if (!next.startsWith("/")) next = `/${next}`;
    onNavigate(next);
  };

  const App = apps[target.id];
  const known = !!getTargetPage(target, path) || path === "/robots.txt" || path === "/source";

  return (
    <div className="card3d overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b-2 border-border bg-secondary px-3 py-2">
        <div className="mr-1 flex gap-1.5">
          <span className="browser-dot bg-destructive" />
          <span className="browser-dot bg-warning" />
          <span className="browser-dot bg-success" />
        </div>
        <button
          type="button"
          onClick={onBack}
          disabled={!canBack}
          className="browser-button"
          aria-label="უკან"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onForward}
          disabled={!canForward}
          className="browser-button"
          aria-label="წინ"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onRefresh}
          className="browser-button"
          aria-label="გადატვირთვა"
        >
          <RotateCw className="h-3.5 w-3.5" />
        </button>
        <form onSubmit={enter} className="min-w-48 flex-1">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && enter(e)}
            aria-label="მისამართის ზოლი"
            className="url-bar"
            spellCheck={false}
          />
        </form>
        <span className="hidden items-center gap-1 text-[10px] font-black uppercase tracking-widest text-success sm:flex">
          <ShieldCheck className="h-4 w-4" /> Sandbox
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-primary/5 px-3 py-1.5 text-[10px] font-bold">
        <span className="flex items-center gap-1 text-primary">
          <Lock className="h-3 w-3" /> ტრენინგული გარემო · რეალური სერვერები არ გამოიყენება
        </span>
        <span className={loaded ? "text-warning" : "text-success"}>
          {loaded ? "● იტვირთება…" : `● 200 OK · ${target.domain}`}
        </span>
      </div>
      <div className="min-h-96 bg-background p-4">
        {known ? (
          <App {...props} />
        ) : (
          <div className="card3d !bg-card p-6 text-center">
            <Globe2 className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-2 font-black">404 Not Found</p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              {path} · {target.domain}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
