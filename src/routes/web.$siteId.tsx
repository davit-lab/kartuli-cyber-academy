import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Check,
  Clock,
  Flag,
  Lightbulb,
  Lock,
  Mail,
  ShieldAlert,
  ShoppingBag,
  Terminal,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ComboBadge } from "@/components/GameEffects";
import { getSite } from "@/data/sites";
import type { SimAction, SimTone, SimWidget } from "@/data/types";
import { checkTask } from "@/lib/labEngine";
import {
  breakCombo,
  comboMultiplier,
  registerCorrect,
  solveTask,
  useProgress,
} from "@/lib/progress";

export const Route = createFileRoute("/web/$siteId")({
  loader: ({ params }) => {
    const site = getSite(params.siteId);
    if (!site) throw notFound();
    return { id: site.id, name: site.name, domain: site.domain, tagline: site.tagline };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.name ?? "საიტი"} — ვებ-სიმულატორი | ჰაქბოქსი` },
      {
        name: "description",
        content: `${loaderData?.domain ?? ""}: ${loaderData?.tagline ?? ""} ტრენინგული ვებ-გარემო რეალური მონაცემების გარეშე.`,
      },
      { property: "og:title", content: `${loaderData?.name ?? "საიტი"} — ჰაქბოქსი` },
      { property: "og:description", content: loaderData?.tagline ?? "ვებ-სიმულატორი" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WebSite,
  notFoundComponent: () => (
    <div className="card3d p-8 text-center">
      <h1 className="text-2xl">საიტი ვერ მოიძებნა</h1>
      <Link to="/web" className="btn3d btn-primary mt-4">
        სიმულატორზე დაბრუნება
      </Link>
    </div>
  ),
});

const icons = { bank: Building2, mail: Mail, shop: ShoppingBag };

const noticeTone: Record<SimTone, string> = {
  primary: "border-primary text-primary",
  success: "border-success text-success",
  warning: "border-warning text-warning",
  danger: "border-destructive text-destructive",
  info: "border-border text-muted-foreground",
};

const actionTone: Record<SimTone, string> = {
  primary: "btn-primary",
  success: "btn-green",
  warning: "btn-primary",
  danger: "btn-red",
  info: "btn3d",
};

interface LogEntry {
  time: string;
  request: string;
  response: string;
  flag?: string;
  reveal?: string;
}

const stamp = () => new Date().toLocaleTimeString("ka-GE", { hour12: false });

function WebSite() {
  const { siteId } = Route.useParams();
  const site = getSite(siteId)!;
  const home = site.pages.find((p) => p.id === site.homePage) ?? site.pages[0]!;
  const [pageId, setPageId] = useState(home.id);
  const [session, setSession] = useState<string[]>([]);
  const [log, setLog] = useState<LogEntry[]>([
    {
      time: stamp(),
      request: `GET https://${site.domain}${home.path} HTTP/1.1`,
      response: `200 OK — ${home.title}`,
    },
  ]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [wrong, setWrong] = useState<string | null>(null);
  const [hints, setHints] = useState<string[]>([]);
  const p = useProgress();
  const logEnd = useRef<HTMLDivElement>(null);
  const page = site.pages.find((x) => x.id === pageId) ?? home;
  const Icon = icons[site.icon];

  useEffect(() => {
    logEnd.current?.scrollIntoView({ block: "nearest" });
  }, [log]);

  const isSolved = (id: string) => p.tasks.includes(`${site.id}:${id}`);
  const solvedCount = site.tasks.filter((t) => isSolved(t.id)).length;
  const found = Array.from(new Set(log.map((e) => e.flag).filter((x): x is string => Boolean(x))));

  const enterPage = (id: string): LogEntry | null => {
    const next = site.pages.find((x) => x.id === id);
    if (!next) return null;
    return {
      time: stamp(),
      request: `GET https://${site.domain}${next.path} HTTP/1.1`,
      response: `200 OK — ${next.title}`,
    };
  };

  const fire = (a: SimAction) => {
    if (a.needs?.some((n) => !session.includes(n))) return;
    const entry: LogEntry = {
      time: stamp(),
      request: a.request,
      response: a.response,
      ...(a.flag ? { flag: a.flag } : {}),
      ...(a.reveal ? { reveal: a.reveal } : {}),
    };
    const enter = a.toPage ? enterPage(a.toPage) : null;
    setLog((l) => [...l, entry, ...(enter ? [enter] : [])]);
    if (a.sets) setSession((s) => Array.from(new Set([...s, ...a.sets!])));
    if (a.flag) toast.success(a.flag);
    else if (a.reveal) toast.info(a.reveal);
    if (enter && a.toPage) setPageId(a.toPage);
  };

  const selectPage = (id: string) => {
    const enter = enterPage(id);
    setPageId(id);
    if (enter) setLog((l) => [...l, enter]);
  };

  const answer = (taskId: string) => {
    const task = site.tasks.find((t) => t.id === taskId)!;
    const value = answers[taskId] ?? "";
    if (checkTask(task, value)) {
      setWrong(null);
      const multiplier = registerCorrect();
      const awarded = Math.round(task.xp * multiplier);
      if (solveTask(site.id, task.id, awarded))
        toast.success(`სწორია! +${awarded} XP · ${multiplier}x combo`);
    } else {
      breakCombo();
      setWrong(taskId);
      window.setTimeout(() => setWrong((w) => (w === taskId ? null : w)), 600);
    }
  };

  return (
    <div>
      <Link
        to="/web"
        className="mb-4 inline-flex items-center gap-1 text-sm font-black uppercase tracking-wide text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> ვებ-სიმულატორი
      </Link>

      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <Icon className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-3xl">{site.name}</h1>
            <p className="font-mono text-sm font-bold text-muted-foreground">
              {site.domain} · {site.kind}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ComboBadge combo={p.combo} multiplier={comboMultiplier(p.combo)} />
          <div className="flex items-center gap-2 rounded-full border-2 border-border px-4 py-1.5 text-sm font-black">
            <Flag className="h-4 w-4 text-success" /> {solvedCount}/{site.tasks.length}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border-2 border-border bg-card shadow-[0_4px_0_var(--border)]">
        <div className="flex items-center gap-2 border-b-2 border-border bg-secondary px-4 py-3">
          <span className="h-3 w-3 rounded-full bg-destructive" />
          <span className="h-3 w-3 rounded-full bg-warning" />
          <span className="h-3 w-3 rounded-full bg-success" />
          <div className="ml-3 flex min-w-0 flex-1 items-center gap-2 rounded-xl border-2 border-border bg-terminal px-3 py-1.5 font-mono text-xs text-terminal-foreground">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              https://{site.domain}
              {page.path}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 border-b-2 border-border px-4 py-3">
          {site.pages.map((x) => (
            <button
              key={x.id}
              type="button"
              onClick={() => selectPage(x.id)}
              className={`rounded-xl border-2 px-3 py-1.5 text-xs font-black uppercase tracking-wide ${x.id === page.id ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:border-primary"}`}
            >
              {x.title}
            </button>
          ))}
        </div>
        <div className="border-b-2 border-warning bg-warning/10 px-4 py-3 text-sm font-bold text-warning">
          <span className="flex items-start gap-2">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" /> სასწავლო სიმულაცია — არ შეიყვანოთ
            ნამდვილი პაროლი, ბარათის მონაცემი ან OTP. ყველა ფორმა ადგილობრივია.
          </span>
        </div>

        <div className="grid gap-0 lg:grid-cols-[1.5fr_1fr]">
          <div className="min-w-0 space-y-5 p-5">
            <div>
              <h2 className="text-2xl">{page.title}</h2>
              {page.lead && <p className="mt-1 text-sm text-muted-foreground">{page.lead}</p>}
            </div>
            {page.widgets.map((w, i) => (
              <WidgetView
                key={`${site.id}-${page.id}-${i}`}
                widget={w}
                onAction={fire}
                session={session}
              />
            ))}
          </div>

          <div className="space-y-4 border-t-2 border-border bg-secondary/30 p-5 lg:border-l-2 lg:border-t-0">
            <div className="card3d p-4">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-lg">
                  <Terminal className="h-5 w-5 text-primary" /> მოთხოვნები
                </h3>
                <button
                  type="button"
                  onClick={() => setLog([])}
                  className="text-xs font-black uppercase text-muted-foreground hover:text-destructive"
                >
                  გასუფთავება
                </button>
              </div>
              {found.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {found.map((f) => (
                    <span
                      key={f}
                      className="rounded-lg bg-success/15 px-2 py-1 font-mono text-[0.68rem] font-black text-success"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              )}
              <div className="term-scroll mt-3 max-h-[26rem] space-y-3 overflow-y-auto pr-1">
                {log.length === 0 && (
                  <p className="text-sm text-muted-foreground">ლოგი გასუფთავებულია.</p>
                )}
                {log.map((e, i) => (
                  <div
                    key={i}
                    className="rounded-xl border-2 border-border bg-terminal p-3 font-mono text-[0.72rem] leading-relaxed text-terminal-foreground"
                  >
                    <div className="mb-1 flex items-center gap-1.5 text-muted-foreground">
                      <Clock className="h-3 w-3" /> {e.time}
                    </div>
                    <pre className="whitespace-pre-wrap break-words font-[inherit]">
                      {e.request}
                    </pre>
                    <pre className="mt-2 whitespace-pre-wrap break-words font-[inherit] text-success">
                      {e.response}
                    </pre>
                    {e.reveal && (
                      <p className="mt-2 font-sans text-xs font-bold text-warning">{e.reveal}</p>
                    )}
                    {e.flag && <p className="mt-2 font-black text-primary">{e.flag}</p>}
                  </div>
                ))}
                <div ref={logEnd} />
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg">ამოცანები</h3>
              {site.tasks.map((t, idx) => {
                const done = isSolved(t.id);
                return (
                  <div
                    key={t.id}
                    className={`card3d p-3 ${done ? "border-success" : ""} ${wrong === t.id ? "anim-shake border-destructive" : ""}`}
                  >
                    <div className="flex gap-2">
                      <span
                        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-black ${done ? "bg-success text-background" : "bg-secondary"}`}
                      >
                        {done ? <Check className="h-4 w-4" strokeWidth={4} /> : idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold leading-snug">{t.q}</p>
                        <p className="mt-0.5 text-[0.65rem] font-black text-primary">+{t.xp} XP</p>
                        {done ? (
                          <p className="mt-1 font-mono text-[0.7rem] font-black text-success">
                            ✓ {t.answer[0]}
                          </p>
                        ) : (
                          <>
                            <form
                              className="mt-2 flex gap-1.5"
                              onSubmit={(e) => {
                                e.preventDefault();
                                answer(t.id);
                              }}
                            >
                              <input
                                value={answers[t.id] ?? ""}
                                onChange={(e) =>
                                  setAnswers((a) => ({ ...a, [t.id]: e.target.value }))
                                }
                                placeholder="GEO{...}"
                                aria-label={`პასუხი ამოცანაზე ${idx + 1}`}
                                className="min-w-0 flex-1 rounded-lg border-2 border-border bg-terminal px-2 py-1.5 font-mono text-xs font-bold outline-none focus:border-primary"
                              />
                              <button
                                type="submit"
                                className="btn3d btn-primary !px-3 !py-1.5 !text-xs"
                              >
                                OK
                              </button>
                            </form>
                            <button
                              type="button"
                              onClick={() => setHints((h) => (h.includes(t.id) ? h : [...h, t.id]))}
                              className="mt-1.5 flex items-center gap-1 text-[0.65rem] font-black uppercase text-muted-foreground hover:text-warning"
                            >
                              {hints.includes(t.id) ? (
                                <Lightbulb className="h-3.5 w-3.5 text-warning" />
                              ) : (
                                <Lightbulb className="h-3.5 w-3.5" />
                              )}
                              {hints.includes(t.id) ? "მინიშნება" : "მინიშნების ჩვენება"}
                            </button>
                            {hints.includes(t.id) && (
                              <p className="mt-1 rounded-lg bg-warning/10 p-2 text-[0.7rem] text-warning">
                                {t.hint}
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ActionButtons({
  actions,
  onAction,
  session,
}: {
  actions: SimAction[];
  onAction: (a: SimAction) => void;
  session: string[];
}) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {actions.map((a) => {
        const locked = a.needs?.some((n) => !session.includes(n)) ?? false;
        return (
          <button
            key={a.id}
            type="button"
            disabled={locked}
            onClick={() => onAction(a)}
            title={locked ? "ჯერ შეასრულეთ წინა ნაბიჯი" : undefined}
            className={`btn3d ${actionTone[a.tone ?? "primary"]} !px-3 !py-2 !text-xs`}
          >
            {a.label}
          </button>
        );
      })}
    </div>
  );
}

function SimForm({
  widget,
  onAction,
}: {
  widget: Extract<SimWidget, { t: "form" }>;
  onAction: (a: SimAction) => void;
}) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(widget.fields.map((f) => [f.name, f.value ?? ""])),
  );

  return (
    <div className="card3d p-5">
      <h3 className="text-xl">{widget.title}</h3>
      {widget.text && <p className="mt-1 text-sm text-muted-foreground">{widget.text}</p>}
      <form
        className="mt-4 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          onAction(widget.submit);
        }}
      >
        {widget.fields.map((f) => (
          <label key={f.name} className="block">
            <span className="text-xs font-black uppercase tracking-wide text-muted-foreground">
              {f.label}
            </span>
            <input
              type={f.type ?? "text"}
              value={f.type === "file" ? undefined : (values[f.name] ?? "")}
              placeholder={f.placeholder}
              onChange={(e) =>
                setValues((v) => ({ ...v, [f.name]: e.target.files?.[0]?.name ?? e.target.value }))
              }
              className="mt-1 w-full rounded-xl border-2 border-border bg-terminal px-3 py-2 font-mono text-sm font-bold outline-none focus:border-primary"
            />
          </label>
        ))}
        <button type="submit" className={`btn3d ${actionTone[widget.submit.tone ?? "primary"]}`}>
          {widget.submit.label}
        </button>
      </form>
      {widget.note && <p className="mt-3 text-xs text-warning">{widget.note}</p>}
    </div>
  );
}

function WidgetView({
  widget,
  onAction,
  session,
}: {
  widget: SimWidget;
  onAction: (a: SimAction) => void;
  session: string[];
}) {
  switch (widget.t) {
    case "hero":
      return (
        <div className="card3d relative overflow-hidden p-6">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/20 blur-3xl" />
          {widget.badge && (
            <span className="relative inline-block rounded-full border-2 border-primary px-3 py-1 font-mono text-[0.68rem] font-black uppercase text-primary">
              {widget.badge}
            </span>
          )}
          <h3 className="relative mt-3 text-2xl">{widget.title}</h3>
          <p className="relative mt-1 text-sm text-muted-foreground">{widget.text}</p>
          {widget.actions && (
            <div className="relative">
              <ActionButtons actions={widget.actions} onAction={onAction} session={session} />
            </div>
          )}
        </div>
      );
    case "notice":
      return (
        <div className={`rounded-2xl border-2 bg-card p-4 ${noticeTone[widget.tone ?? "primary"]}`}>
          <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-wide">
            {widget.tone === "warning" || widget.tone === "danger" ? (
              <AlertTriangle className="h-4 w-4" />
            ) : (
              <ShieldAlert className="h-4 w-4" />
            )}
            {widget.title}
          </h3>
          <p className="mt-1 text-sm font-bold text-foreground/85">{widget.text}</p>
        </div>
      );
    case "panel":
      return (
        <div className="card3d p-5">
          <h3 className="text-xl">{widget.title}</h3>
          {widget.text && <p className="mt-1 text-sm text-muted-foreground">{widget.text}</p>}
          {widget.code && (
            <pre className="term-scroll mt-3 overflow-x-auto rounded-xl border-2 border-border bg-terminal p-3 font-mono text-[0.75rem] leading-relaxed text-terminal-foreground">
              {widget.code}
            </pre>
          )}
          {widget.items && (
            <ul className="mt-3 space-y-1.5 text-sm text-foreground/85">
              {widget.items.map((x) => (
                <li key={x} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {x}
                </li>
              ))}
            </ul>
          )}
          {widget.actions && (
            <ActionButtons actions={widget.actions} onAction={onAction} session={session} />
          )}
        </div>
      );
    case "form":
      return <SimForm widget={widget} onAction={onAction} />;
    case "table":
      return (
        <div className="card3d overflow-hidden">
          <h3 className="border-b-2 border-border p-4 text-lg">{widget.title}</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary text-xs font-black uppercase text-muted-foreground">
                <tr>
                  {widget.columns.map((c) => (
                    <th key={c} className="px-4 py-2">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {widget.rows.map((row, i) => (
                  <tr key={i} className="border-t-2 border-border">
                    {row.map((cell, j) => (
                      <td key={j} className="px-4 py-2 font-bold">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    case "inbox":
      return (
        <div className="space-y-3">
          <h3 className="text-lg">{widget.title}</h3>
          {widget.messages.map((m) => (
            <div key={m.id} className="card3d p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-black text-muted-foreground">{m.from}</span>
                <span className="font-mono text-xs text-muted-foreground">{m.time}</span>
              </div>
              <h4 className="mt-1 text-lg font-black">{m.subject}</h4>
              {m.tags && (
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {m.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg bg-warning/15 px-2 py-0.5 text-[0.65rem] font-black uppercase text-warning"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <pre className="mt-3 whitespace-pre-wrap break-words font-sans text-sm text-foreground/85">
                {m.body}
              </pre>
              <ActionButtons actions={m.actions} onAction={onAction} session={session} />
            </div>
          ))}
        </div>
      );
    case "chat":
      return (
        <div className="card3d p-5">
          <h3 className="text-xl">{widget.title}</h3>
          <div className="mt-4 space-y-3">
            {widget.lines.map((l, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-2xl border-2 border-border px-3 py-2 text-sm ${l.who === "აგენტი" ? "ml-auto bg-primary/10" : "bg-secondary"}`}
              >
                <div className="text-[0.65rem] font-black uppercase text-muted-foreground">
                  {l.who}
                </div>
                <div className="mt-0.5 font-bold">{l.text}</div>
              </div>
            ))}
          </div>
          <ActionButtons actions={widget.actions} onAction={onAction} session={session} />
        </div>
      );
    case "products":
      return (
        <div>
          <h3 className="mb-3 text-lg">{widget.title}</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            {widget.items.map((item) => (
              <div key={item.id} className="card3d flex flex-col p-4">
                <div className="grid h-20 place-items-center rounded-xl bg-secondary">
                  <ShoppingBag className="h-10 w-10 text-primary" />
                </div>
                <h4 className="mt-3 text-sm font-black leading-snug">{item.name}</h4>
                <p className="mt-1 flex-1 text-xs text-muted-foreground">{item.desc}</p>
                <p className="mt-2 text-lg font-black text-primary">{item.price}</p>
                <ActionButtons actions={item.actions} onAction={onAction} session={session} />
              </div>
            ))}
          </div>
        </div>
      );
  }
}
