import {
  BookOpen,
  Bug,
  Check,
  ChevronRight,
  Flag,
  Lightbulb,
  Radar,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import type { Lab, Room, RoomPhase } from "@/data/types";
import { checkTask } from "@/lib/labEngine";
import {
  breakCombo,
  comboMultiplier,
  registerCorrect,
  solveTask,
  useProgress,
} from "@/lib/progress";

const phaseMeta: Record<RoomPhase, { label: string; icon: LucideIcon }> = {
  theory: { label: "თეორია", icon: BookOpen },
  recon: { label: "დაზვერვა", icon: Radar },
  exploit: { label: "ექსპლოიტაცია", icon: Bug },
  flag: { label: "Flag", icon: Flag },
  defense: { label: "დაცვა", icon: ShieldCheck },
};

export const RoomPanel = ({ room, lab }: { room: Room; lab: Lab }) => {
  const p = useProgress();
  const [active, setActive] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [wrong, setWrong] = useState<Record<string, boolean>>({});
  const [hints, setHints] = useState<Record<string, boolean>>({});
  const step = room.steps[active] ?? room.steps[0]!;
  const task = lab.tasks.find((t) => t.id === step.taskId) ?? lab.tasks[active]!;
  const solved = p.tasks.includes(`${lab.id}:${task.id}`);

  const answer = (e: FormEvent) => {
    e.preventDefault();
    if (solved) return;
    const value = answers[task.id] ?? "";
    if (!checkTask(task, value)) {
      breakCombo();
      setWrong((w) => ({ ...w, [task.id]: true }));
      window.setTimeout(() => setWrong((w) => ({ ...w, [task.id]: false })), 600);
      return;
    }
    const multiplier = registerCorrect();
    const awarded = Math.round(task.xp * multiplier);
    if (solveTask(lab.id, task.id, awarded)) {
      toast.success(`სწორია! +${awarded} XP · ${multiplier}x combo`);
      setActive((i) => Math.min(i + 1, room.steps.length - 1));
    }
  };

  return (
    <div className="card3d flex h-full flex-col overflow-hidden">
      <div className="border-b-2 border-border bg-secondary px-4 py-3">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">
          Guided Mode · Task Briefing
        </p>
        <h2 className="mt-1 text-lg font-black">{room.title}</h2>
        <p className="mt-1 text-xs text-muted-foreground">{room.objective}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {room.steps.map((s, i) => {
            const sTask = lab.tasks.find((t) => t.id === s.taskId);
            const done = !!sTask && p.tasks.includes(`${lab.id}:${sTask.id}`);
            const Meta = phaseMeta[s.phase].icon;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActive(i)}
                title={s.title}
                className={`flex h-8 w-8 items-center justify-center rounded-lg border-2 transition-all ${
                  i === active
                    ? "border-primary bg-primary text-primary-foreground ring-2 ring-primary/20"
                    : done
                      ? "border-success bg-success/15 text-success"
                      : "border-border bg-background text-muted-foreground hover:border-primary"
                }`}
              >
                {done ? <Check className="h-4 w-4" /> : <Meta className="h-4 w-4" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-h-[calc(100vh-19rem)] flex-1 space-y-4 overflow-auto p-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary">
            {(() => {
              const Icon = phaseMeta[step.phase].icon;
              return <Icon className="h-3.5 w-3.5" />;
            })()}
            {phaseMeta[step.phase].label} · {step.xp} XP
          </div>
          <h3 className="mt-1 text-xl font-black">{step.title}</h3>
          <p className="mt-1 text-sm font-bold text-foreground/80">{step.goal}</p>
        </div>

        <div className="rounded-xl border-2 border-border bg-background p-3">
          <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            ბრიფინგი
          </p>
          <p className="text-sm leading-relaxed">{step.briefing}</p>
        </div>

        <div>
          <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            ინსტრუქციები
          </p>
          <ol className="space-y-2">
            {step.instructions.map((instruction, i) => (
              <li key={instruction} className="flex gap-2 text-sm">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-primary/15 text-[10px] font-black text-primary">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{instruction}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {room.tools.map((tool) => (
            <span
              key={tool}
              className="rounded-full border border-border bg-background px-2 py-1 text-[10px] font-bold text-muted-foreground"
            >
              {tool}
            </span>
          ))}
        </div>

        {step.defense ? (
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              {step.defense.language} · კოდის შედარება
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <p className="mb-1 text-[10px] font-black uppercase text-destructive">
                  არაუსაფრთხო
                </p>
                <pre className="code-block whitespace-pre-wrap !text-[10px]">
                  {step.defense.insecure}
                </pre>
              </div>
              <div>
                <p className="mb-1 text-[10px] font-black uppercase text-success">უსაფრთხო</p>
                <pre className="code-block whitespace-pre-wrap !text-[10px]">
                  {step.defense.secure}
                </pre>
              </div>
            </div>
            <p className="rounded-lg border-2 border-success/30 bg-success/10 px-3 py-2 text-xs text-success">
              {step.defense.note}
            </p>
          </div>
        ) : null}

        <form
          onSubmit={answer}
          className="space-y-2 rounded-xl border-2 border-primary/30 bg-primary/5 p-3"
        >
          <p className="text-[10px] font-black uppercase tracking-widest text-primary">
            ამოცანის პასუხი
          </p>
          <p className="text-sm font-bold">{task.q}</p>
          <div className="flex gap-2">
            <input
              value={answers[task.id] ?? ""}
              onChange={(e) => setAnswers((a) => ({ ...a, [task.id]: e.target.value }))}
              placeholder={solved ? "ამოხსნილია" : step.expected}
              disabled={solved}
              className={`field font-mono text-xs ${wrong[task.id] ? "field-error" : ""}`}
            />
            <button
              type="submit"
              disabled={solved}
              className="btn3d btn-primary shrink-0 !px-3 !py-2 !text-xs"
            >
              {solved ? <Check className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          </div>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setHints((h) => ({ ...h, [task.id]: !h[task.id] }))}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-warning hover:underline"
            >
              <Lightbulb className="h-3.5 w-3.5" /> მინიშნება
            </button>
            <span className="text-[10px] font-bold text-muted-foreground">
              Combo ×{comboMultiplier(p.combo)}
            </span>
          </div>
          {hints[task.id] ? (
            <p className="rounded-lg border-2 border-warning/40 bg-warning/10 px-3 py-2 text-xs text-warning">
              {task.hint}
            </p>
          ) : null}
          {solved ? (
            <p className="text-xs font-black text-success">
              {step.phase === "flag" ? "Flag აღებულია სამუშაო მაგიდიდან." : "ნაბიჯი დასრულებულია."}
            </p>
          ) : null}
        </form>
      </div>
    </div>
  );
};
