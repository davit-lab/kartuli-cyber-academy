import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BookText,
  Dumbbell,
  Flame,
  Globe2,
  Radio,
  Route as RouteIcon,
  ShieldCheck,
  TerminalSquare,
  Zap,
} from "lucide-react";
import { Mascot } from "@/components/Mascot";
import { OperationMap } from "@/components/home/OperationMap";
import { getAvatar } from "@/data/avatars";
import { glossary } from "@/data/glossary";
import { questions } from "@/data/exercises";
import { labs } from "@/data/labs";
import { campaign, rankForXp } from "@/data/story";
import { sites } from "@/data/sites";
import { allLessons, modules } from "@/data/theory";
import { levelName, levelOf, useProgress } from "@/lib/progress";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ჰაქბოქსი — ისწავლე ჰაკინგი ქართულად" },
      {
        name: "description",
        content:
          "თეორია, რეალისტური ლაბები ტერმინალში, ტრენინგული ვებსაიტები, სავარჯიშოები და ტერმინების ლექსიკონი — კიბერუსაფრთხოება ქართულად, Hack The Box-ის სტილში.",
      },
      { property: "og:title", content: "ჰაქბოქსი — ისწავლე ჰაკინგი ქართულად" },
      {
        property: "og:description",
        content: "თეორია, ლაბები, ვებ-სიმულატორი, სავარჯიშოები და ტერმინები კიბერუსაფრთხოებაში.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function SectionHead({ index, title, meta }: { index: string; title: string; meta: string }) {
  return (
    <div className="ops-section-head">
      <span className="ops-section-index">{index}</span>
      <div>
        <h2 className="text-2xl">{title}</h2>
        <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          {meta}
        </p>
      </div>
    </div>
  );
}

function Home() {
  const p = useProgress();
  const next = allLessons.find((x) => !p.lessons.includes(x.lesson.id)) ?? allLessons[0]!;
  const rank = rankForXp(p.xp);
  const rankIndex = campaign.ranks.findIndex((r) => r.xp === rank.xp);
  const nextRank = campaign.ranks[rankIndex + 1];
  const rankProgress = nextRank
    ? Math.min(100, ((p.xp - rank.xp) / (nextRank.xp - rank.xp)) * 100)
    : 100;
  const doneTasks = p.tasks.length;
  const totalTasks =
    labs.reduce((n, l) => n + l.tasks.length, 0) + sites.reduce((n, s) => n + s.tasks.length, 0);
  const quizCats = new Set(questions.map((q) => q.cat)).size;
  const avatarVariant = getAvatar(p.avatar)?.variant ?? "hoodie";

  const missions = campaign.missions.slice(0, 4).map((m) => {
    const lab = labs.find((l) => l.id === m.labId);
    return {
      ...m,
      done: lab ? lab.tasks.every((t) => p.tasks.includes(`${lab.id}:${t.id}`)) : false,
    };
  });
  const cleared = missions.filter((m) => m.done).length;

  const pillars = [
    {
      to: "/theory",
      icon: BookOpen,
      title: "თეორია",
      text: `${modules.length} მოდული · ${allLessons.length} გაკვეთილი`,
      tone: "text-primary",
    },
    {
      to: "/practice",
      icon: TerminalSquare,
      title: "პრაქტიკა",
      text: `${labs.length} ლაბი · ${labs.reduce((n, l) => n + l.tasks.length, 0)} ამოცანა`,
      tone: "text-success",
    },
    {
      to: "/web",
      icon: Globe2,
      title: "ვებ-სიმულატორი",
      text: `${sites.length} საიტი · ${sites.reduce((n, s) => n + s.tasks.length, 0)} ამოცანა`,
      tone: "text-warning",
    },
    {
      to: "/exercises",
      icon: Dumbbell,
      title: "სავარჯიშო",
      text: `${questions.length} კითხვა ${quizCats} თემაში`,
      tone: "text-primary",
    },
    {
      to: "/terms",
      icon: BookText,
      title: "ტერმინები",
      text: `${glossary.length} ტერმინი ქართულად`,
      tone: "text-muted-foreground",
    },
  ] as const;

  return (
    <div className="space-y-10">
      <section className="ops-hero">
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(20rem,0.95fr)]">
          <div className="relative z-10">
            <div className="ops-kicker">
              <Radio className="h-3.5 w-3.5" /> Campaign active / {rank.codename}
            </div>
            <h1 className="ops-title mt-5">{campaign.name}</h1>
            <p className="mt-2 text-lg font-black text-primary">{campaign.subtitle}</p>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {campaign.briefing}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/theory/$lessonId"
                params={{ lessonId: next.lesson.id }}
                className="btn3d btn-primary"
              >
                {p.lessons.length ? "გაგრძელება" : "დაწყება"} <ArrowRight />
              </Link>
              <Link to="/practice" className="btn3d">
                <TerminalSquare /> ლაბები
              </Link>
            </div>
            <div className="ops-handler mt-7 max-w-lg">
              <Mascot size={58} mood={p.xp ? "wow" : "happy"} variant={avatarVariant} />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-primary">
                  Handler / გუგა
                </p>
                <p className="mt-1 text-sm font-bold">{campaign.mascotLines[p.xp ? 1 : 0]?.text}</p>
              </div>
            </div>
          </div>
          <div className="relative z-10">
            <p className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <RouteIcon className="h-3.5 w-3.5 text-primary" /> Case route
              </span>
              <span>{String(cleared).padStart(2, "0")} / 04</span>
            </p>
            <OperationMap
              title={campaign.name}
              nodes={missions}
              completed={cleared}
              total={missions.length}
            />
            <div className="mt-3 grid grid-cols-2 gap-2">
              {missions.slice(0, 2).map((m) => (
                <Link
                  key={m.labId}
                  to="/practice/$labId"
                  params={{ labId: m.labId }}
                  className="ops-mini-mission"
                >
                  <span className="font-mono text-[10px] text-primary">CH.{m.chapter}</span>
                  <span className="mt-1 block truncate text-xs font-black">{m.title}</span>
                  <span className="mt-1 block truncate font-mono text-[10px] text-muted-foreground">
                    {m.target}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="ops-telemetry">
        <div className="ops-metric">
          <span className="ops-metric-label">
            <Zap className="h-4 w-4" /> Experience
          </span>
          <strong className="ops-metric-value">{p.xp}</strong>
          <span className="ops-metric-foot">XP accumulated</span>
        </div>
        <div className="ops-metric">
          <span className="ops-metric-label">
            <Flame className="h-4 w-4" /> Streak
          </span>
          <strong className="ops-metric-value">{p.streak}</strong>
          <span className="ops-metric-foot">consecutive days</span>
        </div>
        <div className="ops-metric">
          <span className="ops-metric-label">
            <ShieldCheck className="h-4 w-4" /> Flags
          </span>
          <strong className="ops-metric-value">
            {doneTasks}
            <span className="text-base text-muted-foreground">/{totalTasks}</span>
          </strong>
          <span className="ops-metric-foot">objectives resolved</span>
        </div>
        <div className="ops-metric ops-rank">
          <span className="ops-metric-label">
            <Radio className="h-4 w-4" /> Current rank
          </span>
          <strong className="text-lg font-black">{rank.name}</strong>
          <span className="font-mono text-[10px] text-primary">
            LVL {levelOf(p.xp)} · {levelName(p.xp)}
          </span>
          <div className="ops-progress mt-2">
            <span style={{ width: `${rankProgress}%` }} />
          </div>
          <span className="ops-metric-foot">
            {nextRank ? `next: ${nextRank.name} · ${nextRank.xp} XP` : "maximum rank reached"}
          </span>
        </div>
      </section>

      <section>
        <SectionHead index="01" title="სასწავლო არხები" meta="Choose your entry point" />
        <div className="ops-channel-grid">
          {pillars.map((x, i) => (
            <Link key={x.to} to={x.to} className="ops-channel">
              <span className="ops-channel-index">{String(i + 1).padStart(2, "0")}</span>
              <span className={`ops-channel-icon ${x.tone}`}>
                <x.icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block text-base font-black">{x.title}</strong>
                <span className="block truncate text-xs text-muted-foreground">{x.text}</span>
              </span>
              <ArrowUpRight className="ops-channel-arrow h-5 w-5" />
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
        <section>
          <SectionHead index="02" title="აქტიური ოპერაციები" meta="Campaign missions" />
          <div className="ops-mission-list">
            {missions.map((m) => (
              <Link
                key={m.labId}
                to="/practice/$labId"
                params={{ labId: m.labId }}
                className={`ops-mission ${m.done ? "ops-mission-done" : ""}`}
              >
                <span className="ops-mission-chapter">{m.chapter}</span>
                <span className="min-w-0 flex-1">
                  <strong className="block truncate text-lg font-black">{m.title}</strong>
                  <span className="mt-1 block font-mono text-[10px] text-primary">{m.target}</span>
                  <span className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                    {m.briefing}
                  </span>
                </span>
                <span className="ops-mission-status">
                  {m.done ? "CLEARED" : "OPEN"} <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <SectionHead index="03" title="შენი გზა" meta="Learning path" />
          <Link
            to="/theory/$lessonId"
            params={{ lessonId: next.lesson.id }}
            className="ops-next-card block"
          >
            <span className="font-mono text-[10px] uppercase tracking-widest text-primary">
              Next lesson / {next.module.title}
            </span>
            <strong className="mt-3 block text-xl font-black">{next.lesson.title}</strong>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-black text-primary">
              Continue <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
          <div className="ops-path mt-3">
            {modules.map((m, i) => {
              const done = m.lessons.filter((l) => p.lessons.includes(l.id)).length;
              const pct = (done / m.lessons.length) * 100;
              return (
                <Link
                  key={m.id}
                  to="/theory/$lessonId"
                  params={{ lessonId: m.lessons[0]!.id }}
                  className="ops-path-row"
                >
                  <span className="ops-path-node">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-black">{m.title}</span>
                    <span className="ops-progress mt-1.5 block">
                      <span style={{ width: `${pct}%` }} />
                    </span>
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {done}/{m.lessons.length}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
