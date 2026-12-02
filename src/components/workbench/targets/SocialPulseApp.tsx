import { MessageSquare, Search, ShieldAlert, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import type { HttpExchange } from "@/lib/targetEngine";
import { pageResponse, searchBlog, submitComment } from "@/lib/targetEngine";
import type { MiniAppProps } from "../shared";

export const SocialPulseApp = ({ target, path, onNavigate, onExchange, onFlag }: MiniAppProps) => {
  const queryFromPath = new URLSearchParams(path.split("?")[1] ?? "").get("q") ?? "";
  const [query, setQuery] = useState(queryFromPath);
  const [text, setText] = useState("");
  const [comments, setComments] = useState<string[]>([
    "გიორგი: ძალიან სასარგებლო სტატია!",
    "ანა: გმადლობთ მაგალითისთვის.",
  ]);
  const [result, setResult] = useState<HttpExchange | null>(null);
  const [stolenCookie, setStolenCookie] = useState("");

  useEffect(() => setQuery(queryFromPath), [queryFromPath]);

  const runSearch = (e: FormEvent) => {
    e.preventDefault();
    onNavigate(query ? `/?q=${encodeURIComponent(query)}` : "/");
    const next = searchBlog(target, query);
    onExchange(next);
    if (next.flag) {
      onFlag(next.flag);
      setStolenCookie(`session=admin_session; flag=${next.flag}`);
    }
    setResult(next);
  };

  const addComment = (e: FormEvent) => {
    e.preventDefault();
    const next = submitComment(target, text);
    onExchange(next);
    if (next.flag) {
      onFlag(next.flag);
      setStolenCookie(`session=admin_session; flag=${next.flag}`);
    }
    if (text.trim()) setComments((c) => [...c, `შენ: ${text}`]);
    setResult(next);
    setText("");
  };

  if (path === "/robots.txt" || path === "/source" || path === "/tickets") {
    return <pre className="code-block whitespace-pre-wrap">{pageResponse(target, path)}</pre>;
  }

  return (
    <div className="space-y-4">
      <div className="card3d !bg-card p-4">
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-black">SocialPulse · ძიება</h3>
        </div>
        <form onSubmit={runSearch} className="mt-3 flex gap-2">
          <input
            className="field font-mono text-xs"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ძებნა ან <script>...</script>"
          />
          <button type="submit" className="btn3d btn-primary shrink-0">
            ძებნა
          </button>
        </form>
        {query ? (
          <p className="mt-3 rounded-lg border-2 border-border bg-background px-3 py-2 text-xs">
            ასახული შედეგი: <span className="break-all font-mono text-warning">{query}</span>
          </p>
        ) : null}
      </div>

      <div className="card3d !bg-card p-4">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-black">კომენტარები</h3>
        </div>
        <div className="mt-3 space-y-2">
          {comments.map((comment, i) => (
            <div
              key={`${i}-${comment.slice(0, 8)}`}
              className="rounded-xl border-2 border-border bg-background px-3 py-2 text-sm"
            >
              <span className="break-all">{comment}</span>
            </div>
          ))}
        </div>
        <form onSubmit={addComment} className="mt-3 space-y-2">
          <textarea
            className="field min-h-20 font-mono text-xs"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="<img src=x onerror='alert(1)'>"
          />
          <button type="submit" className="btn3d btn-primary btn-block">
            კომენტარის გამოქვეყნება
          </button>
        </form>
      </div>

      {result ? (
        <pre className="code-block max-h-48 overflow-auto whitespace-pre-wrap">
          {result.response}
        </pre>
      ) : null}

      {stolenCookie ? (
        <div
          className="fixed inset-0 z-40 grid place-items-center bg-background/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="card3d w-full max-w-md border-destructive p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 font-black text-destructive">
                <ShieldAlert className="h-5 w-5" /> XSS · სესიის მოპარვა
              </div>
              <button
                type="button"
                onClick={() => setStolenCookie("")}
                className="browser-button"
                aria-label="დახურვა"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm">
              Sandbox-ში სიმულირებულია ადმინისტრატორის cookie-ის წაკითხვა:
            </p>
            <pre className="code-block mt-3 break-all whitespace-pre-wrap !text-[11px]">
              {stolenCookie}
            </pre>
          </div>
        </div>
      ) : null}
    </div>
  );
};
