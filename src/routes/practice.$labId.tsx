import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Check, Flag, Lightbulb, Lock } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ComboBadge, CrtTerminal, MascotStage, PwnedBanner } from "@/components/GameEffects";
import { RoomWorkbench } from "@/components/workbench/RoomWorkbench";
import { getLab } from "@/data/labs";
import { getRoom } from "@/data/rooms";
import { campaign, getMission } from "@/data/story";
import type { Lab } from "@/data/types";
import { checkTask, runCommand, type ShellState } from "@/lib/labEngine";
import {
  breakCombo,
  comboMultiplier,
  registerCorrect,
  solveTask,
  useProgress,
} from "@/lib/progress";

export const Route = createFileRoute("/practice/$labId")({
  loader: ({ params }) => {
    const lab = getLab(params.labId);
    if (!lab) throw notFound();
    return { id: lab.id, title: lab.title, kind: lab.kind, story: lab.story };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "ლაბი"} — პრაქტიკა | ჰაქბოქსი` },
      {
        name: "description",
        content: `${loaderData?.kind ?? ""}: ${loaderData?.story ?? "ინტერაქტიული ლაბი ტერმინალში."}`,
      },
      { property: "og:title", content: `${loaderData?.title ?? "ლაბი"} — ჰაქბოქსი` },
      { property: "og:description", content: loaderData?.kind ?? "ინტერაქტიული ლაბი" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LabPage,
  notFoundComponent: () => (
    <div className="card3d p-8 text-center">
      <h1 className="text-2xl">ლაბი ვერ მოიძებნა</h1>
      <Link to="/practice" className="btn3d btn-primary mt-4">
        ლაბებზე დაბრუნება
      </Link>
    </div>
  ),
});

interface Line {
  kind: "cmd" | "out";
  prompt?: string;
  text: string;
}

function LabPage() {
  const { labId } = Route.useParams();
  const lab = getLab(labId)!;
  const room = getRoom(labId);
  if (room) return <RoomWorkbench key={lab.id} room={room} lab={lab} />;
  return <LabView key={lab.id} lab={lab} />;
}

function LabView({ lab }: { lab: Lab }) {
  const p = useProgress();
  const [state, setState] = useState<ShellState>({ ctx: lab.startCtx, flags: [] });
  const [lines, setLines] = useState<Line[]>([
    { kind: "out", text: `# ${lab.title} — ${lab.ip}\n${lab.intro}` },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [hpos, setHpos] = useState(-1);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [wrong, setWrong] = useState<string | null>(null);
  const [hints, setHints] = useState<string[]>([]);

  const prompt = lab.prompts[state.ctx] ?? "$";
  const secret = state.ctx === "ssh_pw";
  const isSolved = (id: string) => p.tasks.includes(`${lab.id}:${id}`);
  const solvedCount = lab.tasks.filter((t) => isSolved(t.id)).length;
  const mission = getMission(lab.id);
  const [effect, setEffect] = useState<"dance" | "glitch" | "pwned" | null>(null);
  const multiplier = comboMultiplier(p.combo);

  const flash = (kind: "dance" | "glitch" | "pwned") => {
    setEffect(kind);
    window.setTimeout(
      () => setEffect((e) => (e === kind ? null : e)),
      kind === "pwned" ? 1800 : 700,
    );
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [lines]);

  const submit = (raw: string) => {
    const cmd = raw.trim();
    const shown: Line = { kind: "cmd", prompt, text: secret ? "" : raw };
    if (cmd === "clear") {
      setLines([]);
      return;
    }
    if (cmd === "hint") {
      const t = lab.tasks.find((x) => !isSolved(x.id));
      setLines((l) => [
        ...l,
        shown,
        { kind: "out", text: t ? `მინიშნება: ${t.hint}` : "ყველა ამოცანა შესრულებულია!" },
      ]);
      return;
    }
    const res = runCommand(lab, state, raw);
    setState(res.state);
    const out: Line[] = res.out ? [{ kind: "out", text: res.out }] : [];
    setLines((l) => [...l, shown, ...out]);
    if (cmd && !secret) setHistory((h) => [...h, raw]);
    setHpos(-1);
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      submit(input);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const n = hpos < 0 ? history.length - 1 : Math.max(0, hpos - 1);
      setHpos(n);
      setInput(history[n] ?? "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (hpos < 0) return;
      const n = hpos + 1;
      if (n >= history.length) {
        setHpos(-1);
        setInput("");
      } else {
        setHpos(n);
        setInput(history[n] ?? "");
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  const answer = (taskId: string) => {
    const t = lab.tasks.find((x) => x.id === taskId)!;
    const val = answers[taskId] ?? "";
    if (checkTask(t, val)) {
      setWrong(null);
      const xpMultiplier = registerCorrect();
      const awarded = Math.round(t.xp * xpMultiplier);
      if (solveTask(lab.id, t.id, awarded)) {
        flash("dance");
        if (solvedCount + 1 === lab.tasks.length) flash("pwned");
        toast.success(`სწორია! +${awarded} XP · ${xpMultiplier}x combo`);
      }
    } else {
      breakCombo();
      setWrong(taskId);
      flash("glitch");
      window.setTimeout(() => setWrong((w) => (w === taskId ? null : w)), 600);
    }
  };

  return (
    <div>
      <Link
        to="/practice"
        className="mb-4 inline-flex items-center gap-1 text-sm font-black uppercase tracking-wide text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> ლაბები
      </Link>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-mono text-3xl text-primary">{lab.title}</h1>
          <p className="text-sm font-black uppercase tracking-wider text-muted-foreground">
            {lab.kind} · {lab.ip} · {lab.difficulty}
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full border-2 border-border px-4 py-1.5 text-sm font-black">
          <Flag className="h-4 w-4 text-success" /> {solvedCount}/{lab.tasks.length}
        </div>
      </div>
      <p className="mb-5 text-sm text-foreground/85">{lab.story}</p>

      {mission && (
        <div className="card3d mb-5 flex flex-wrap items-center justify-between gap-4 border-primary p-4">
          <div className="max-w-xl">
            <div className="font-mono text-xs font-black uppercase tracking-widest text-primary">
              Chapter {mission.chapter} · {mission.target}
            </div>
            <div className="mt-1 text-lg font-black">{mission.title}</div>
            <p className="mt-1 text-sm text-muted-foreground">{mission.briefing}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <ComboBadge combo={p.combo} multiplier={multiplier} />
            <MascotStage
              mood={effect === "glitch" ? "sad" : effect ? "wow" : "happy"}
              line={campaign.mascotLines[effect === "glitch" ? 2 : p.combo ? 1 : 0]?.text}
              dancing={effect === "dance"}
              size={64}
            />
          </div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        {/* terminal */}
        <div
          className="flex h-[30rem] flex-col overflow-hidden rounded-2xl border-2 border-border bg-terminal shadow-[0_4px_0_var(--border)] lg:h-[36rem]"
          onClick={() => inputRef.current?.focus()}
        >
          <div className="flex items-center gap-2 border-b-2 border-border bg-card px-4 py-2.5">
            <span className="h-3 w-3 rounded-full bg-destructive" />
            <span className="h-3 w-3 rounded-full bg-warning" />
            <span className="h-3 w-3 rounded-full bg-success" />
            <span className="ml-3 font-mono text-xs font-bold text-muted-foreground">
              {prompt.replace(/[:$#]$/, "")} — {lab.ip}
            </span>
          </div>
          <CrtTerminal
            className="term-scroll flex-1 overflow-y-auto p-4 font-mono text-[0.82rem] leading-relaxed"
            role="log"
            aria-label="ტერმინალი"
          >
            {lines.map((l, i) =>
              l.kind === "cmd" ? (
                <div key={i} className="whitespace-pre-wrap break-words">
                  <span className="font-extrabold text-primary">{l.prompt}</span>{" "}
                  <span className="text-foreground">{l.text}</span>
                </div>
              ) : (
                <pre
                  key={i}
                  className="anim-type whitespace-pre-wrap break-words font-[inherit] text-terminal-foreground"
                >
                  {l.text}
                </pre>
              ),
            )}
            <div className="mt-0.5 flex items-center gap-2">
              <span className="shrink-0 font-extrabold text-primary">{prompt}</span>
              <input
                ref={inputRef}
                value={input}
                type={secret ? "password" : "text"}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKey}
                autoFocus
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
                aria-label="ტერმინალის ბრძანება"
                className="min-w-0 flex-1 bg-transparent font-bold text-foreground caret-primary outline-none"
              />
            </div>
            <div ref={endRef} />
          </CrtTerminal>
          <div className="border-t-2 border-border bg-card px-4 py-2 text-xs font-bold text-muted-foreground">
            <code className="font-mono">help</code> · <code className="font-mono">hint</code> ·{" "}
            <code className="font-mono">clear</code> · ↑ ისტორია
          </div>
        </div>

        {/* tasks */}
        <div className="space-y-3">
          <h2 className="text-xl">ამოცანები</h2>
          {lab.tasks.map((t, idx) => {
            const done = isSolved(t.id);
            return (
              <div
                key={t.id}
                className={`card3d p-4 ${done ? "border-success" : ""} ${wrong === t.id ? "anim-shake border-destructive" : ""}`}
                style={done ? { boxShadow: "0 4px 0 var(--success-edge)" } : undefined}
              >
                <div className="flex gap-3">
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-black ${done ? "bg-success text-background" : "bg-secondary"}`}
                  >
                    {done ? <Check className="h-4 w-4" strokeWidth={4} /> : idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold leading-snug">{t.q}</p>
                    <p className="mt-0.5 text-xs font-black text-primary">+{t.xp} XP</p>
                    {done ? (
                      <p className="mt-2 font-mono text-xs font-bold text-success">
                        ✓ {t.answer[0]?.replace(/^geo/, "GEO")}
                      </p>
                    ) : (
                      <>
                        <form
                          className="mt-2 flex gap-2"
                          onSubmit={(e) => {
                            e.preventDefault();
                            answer(t.id);
                          }}
                        >
                          <input
                            value={answers[t.id] ?? ""}
                            onChange={(e) => setAnswers((a) => ({ ...a, [t.id]: e.target.value }))}
                            placeholder="პასუხი / GEO{...}"
                            aria-label={`პასუხი ამოცანაზე ${idx + 1}`}
                            className="min-w-0 flex-1 rounded-xl border-2 border-border bg-terminal px-3 py-2 font-mono text-sm font-bold outline-none focus:border-primary"
                          />
                          <button type="submit" className="btn3d btn-primary !px-4 !py-2">
                            OK
                          </button>
                        </form>
                        <button
                          type="button"
                          onClick={() => setHints((h) => (h.includes(t.id) ? h : [...h, t.id]))}
                          className="mt-2 flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-muted-foreground hover:text-warning"
                        >
                          {hints.includes(t.id) ? (
                            <Lightbulb className="h-4 w-4 text-warning" />
                          ) : (
                            <Lock className="h-4 w-4" />
                          )}
                          {hints.includes(t.id) ? "მინიშნება" : "მინიშნების ჩვენება"}
                        </button>
                        {hints.includes(t.id) && (
                          <p className="mt-1 rounded-lg bg-warning/10 p-2 font-mono text-xs text-warning">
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
          {solvedCount === lab.tasks.length && (
            <div
              className="card3d anim-pop border-success p-5 text-center"
              style={{ boxShadow: "0 4px 0 var(--success-edge)" }}
            >
              <div className="text-2xl font-black text-success">მანქანა გატეხილია!</div>
              <MascotStage mood="pwned" line={campaign.mascotLines[1]?.text} size={72} dancing />
              <Link to="/practice" className="btn3d btn-green mt-3">
                შემდეგი ლაბი
              </Link>
            </div>
          )}
        </div>
      </div>
      {effect === "pwned" && <PwnedBanner title={lab.title} />}
    </div>
  );
}
