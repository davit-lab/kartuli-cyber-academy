import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Dumbbell } from "lucide-react";
import { toast } from "sonner";
import { ComboBadge } from "@/components/GameEffects";
import { Blocks } from "@/components/Rich";
import { allLessons, findLesson } from "@/data/theory";
import { comboMultiplier, completeLesson, registerCorrect, useProgress } from "@/lib/progress";

const LESSON_XP = 20;

export const Route = createFileRoute("/theory/$lessonId")({
  loader: ({ params }) => {
    const found = findLesson(params.lessonId);
    if (!found) throw notFound();
    return { id: found.lesson.id, title: found.lesson.title, module: found.module.title };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "გაკვეთილი"} — ჰაქბოქსი` },
      {
        name: "description",
        content: `${loaderData?.module ?? "თეორია"}: ${loaderData?.title ?? ""} — ქართულად, მაგალითებითა და ბრძანებებით.`,
      },
      { property: "og:title", content: `${loaderData?.title ?? "გაკვეთილი"} — ჰაქბოქსი` },
      {
        property: "og:description",
        content: `${loaderData?.module ?? "თეორია"} — ჰაკინგის სასწავლო გაკვეთილი ქართულად.`,
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LessonPage,
  notFoundComponent: () => (
    <div className="card3d p-8 text-center">
      <h1 className="text-2xl">გაკვეთილი ვერ მოიძებნა</h1>
      <Link to="/theory" className="btn3d btn-primary mt-4">
        თეორიაზე დაბრუნება
      </Link>
    </div>
  ),
});

const catByModule: Record<string, string> = {
  intro: "intro",
  linux: "linux",
  net: "net",
  recon: "recon",
  web: "web",
  crypto: "crypto",
  privesc: "privesc",
  defense: "defense",
};

function LessonPage() {
  const { lessonId } = Route.useParams();
  const idx = allLessons.findIndex((x) => x.lesson.id === lessonId);
  const cur = allLessons[idx]!;
  const prev = allLessons[idx - 1];
  const next = allLessons[idx + 1];
  const p = useProgress();
  const done = p.lessons.includes(lessonId);
  const posInModule = cur.module.lessons.findIndex((l) => l.id === lessonId);
  const multiplier = comboMultiplier(p.combo);

  return (
    <article className="mx-auto max-w-3xl">
      <Link
        to="/theory"
        className="mb-4 inline-flex items-center gap-1 text-sm font-black uppercase tracking-wide text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> {cur.module.title}
      </Link>
      <div className="mb-2 flex gap-1.5">
        {cur.module.lessons.map((l, i) => (
          <span
            key={l.id}
            className={`h-2.5 flex-1 rounded-full ${i <= posInModule ? "bg-primary" : "bg-secondary"}`}
          />
        ))}
      </div>
      <h1 className="mt-4 text-3xl sm:text-4xl">{cur.lesson.title}</h1>
      <p className="mt-1 text-sm font-black uppercase tracking-widest text-muted-foreground">
        {cur.lesson.minutes} წუთი · +{LESSON_XP * multiplier} XP
      </p>
      <div className="mt-3">
        <ComboBadge combo={p.combo} multiplier={multiplier} />
      </div>

      <div className="mt-6">
        <Blocks blocks={cur.lesson.blocks} />
      </div>

      <div className="mt-10 space-y-3">
        <button
          className={`btn3d btn-block ${done ? "btn-green" : "btn-primary"}`}
          onClick={() => {
            const xpMultiplier = registerCorrect();
            if (completeLesson(lessonId, LESSON_XP * xpMultiplier))
              toast.success(`+${LESSON_XP * xpMultiplier} XP — გაკვეთილი დასრულებულია!`);
          }}
        >
          <Check /> {done ? "დასრულებულია" : "დავასრულე (+20 XP)"}
        </button>
        <div className="grid grid-cols-2 gap-3">
          {prev ? (
            <Link to="/theory/$lessonId" params={{ lessonId: prev.lesson.id }} className="btn3d">
              <ArrowLeft /> წინა
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to="/theory/$lessonId" params={{ lessonId: next.lesson.id }} className="btn3d">
              შემდეგი <ArrowRight />
            </Link>
          ) : (
            <Link to="/practice" className="btn3d btn-primary">
              პრაქტიკა <ArrowRight />
            </Link>
          )}
        </div>
        <Link
          to="/exercises/$category"
          params={{ category: catByModule[cur.module.id] ?? "intro" }}
          className="btn3d btn-block"
        >
          <Dumbbell /> ივარჯიშე ამ თემაზე
        </Link>
      </div>
    </article>
  );
}
