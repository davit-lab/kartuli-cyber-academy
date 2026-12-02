import { Download, FileText, Package, User } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { HttpExchange } from "@/lib/targetEngine";
import { pageResponse, viewInvoice } from "@/lib/targetEngine";
import type { MiniAppProps } from "../shared";

export const ShopMartApp = ({ target, path, onNavigate, onExchange, onFlag }: MiniAppProps) => {
  const fromPath = new URLSearchParams(path.split("?")[1] ?? "").get("id") ?? "1042";
  const [id, setId] = useState(fromPath);
  const [result, setResult] = useState<HttpExchange | null>(null);
  const [downloaded, setDownloaded] = useState(false);
  const loadedRef = useRef("");

  const load = useCallback(
    (orderId: string) => {
      loadedRef.current = orderId;
      const next = viewInvoice(target, orderId);
      onExchange(next);
      if (next.flag) onFlag(next.flag);
      setResult(next);
    },
    [onExchange, onFlag, target],
  );

  useEffect(() => {
    if (!path.startsWith("/orders") || loadedRef.current === fromPath) return;
    setId(fromPath);
    load(fromPath);
  }, [fromPath, load, path]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onNavigate(`/orders?id=${encodeURIComponent(id)}`);
    load(id);
  };

  if (path === "/robots.txt" || path === "/source" || path === "/profile") {
    return <pre className="code-block whitespace-pre-wrap">{pageResponse(target, path)}</pre>;
  }

  const secret = result?.flag ? target.invoices.find((i) => i.id === id) : undefined;

  return (
    <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
      <div>
        <div className="card3d !bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-black">ShopMart · ჩემი ანგარიში</h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("/profile")}
              className="btn3d !px-3 !py-1.5 !text-xs"
            >
              <User className="mr-1 inline h-3.5 w-3.5" /> პროფილი
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {["1042", "1003", "1002", "1001"].map((orderId) => (
              <button
                key={orderId}
                type="button"
                onClick={() => {
                  setId(orderId);
                  onNavigate(`/orders?id=${orderId}`);
                  load(orderId);
                }}
                className={`btn3d !px-3 !py-1.5 !text-xs ${id === orderId ? "btn-primary" : ""}`}
              >
                შეკვეთა #{orderId}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={submit} className="card3d mt-3 !bg-card p-4">
          <label className="mb-1 block text-[11px] font-black uppercase tracking-wider text-muted-foreground">
            შეკვეთის ID · მისამართის პარამეტრი
          </label>
          <div className="flex gap-2">
            <input className="field font-mono" value={id} onChange={(e) => setId(e.target.value)} />
            <button type="submit" className="btn3d btn-primary shrink-0">
              გახსნა
            </button>
          </div>
          <button
            type="button"
            onClick={() => setDownloaded(true)}
            className="btn3d mt-3 !px-3 !py-2 !text-xs"
          >
            <Download className="mr-1 inline h-3.5 w-3.5" /> Download Invoice (PDF სიმულაცია)
          </button>
          {downloaded ? (
            <p className="mt-2 text-xs font-bold text-success">ფაილი გენერირდა sandbox-ში.</p>
          ) : null}
        </form>
      </div>

      <div className="card3d !bg-card p-4">
        <div className="mb-3 flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-black">შეკვეთის ქვითარი</h3>
        </div>
        {result ? (
          <>
            <p
              className={`text-xs font-black ${result.status === 200 ? "text-success" : "text-destructive"}`}
            >
              HTTP {result.status} · {result.path}
            </p>
            <pre className="code-block mt-3 max-h-64 overflow-auto whitespace-pre-wrap">
              {result.response}
            </pre>
            {secret ? (
              <div className="mt-3 rounded-xl border-2 border-destructive/40 bg-destructive/10 p-3">
                <p className="text-xs font-black uppercase tracking-widest text-destructive">
                  კონფიდენციალური CEO შეკვეთა
                </p>
                <p className="mt-2 break-words font-mono text-sm font-black text-destructive">
                  {secret.secret}
                </p>
              </div>
            ) : null}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            აირჩიე შეკვეთა ან შეცვალე id მისამართის ზოლში.
          </p>
        )}
      </div>
    </div>
  );
};
