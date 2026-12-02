import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  Check,
  Crown,
  Eye,
  Globe,
  Key,
  Network,
  Radar,
  Shield,
  Terminal,
} from "lucide-react";
import { allLessons, modules } from "@/data/theory";
import { useProgress } from "@/lib/progress";

export const Route = createFileRoute("/theory/")({
  head: () => ({
    meta: [
      { title: "თეორია — ჰაქბოქსი" },
      {
        name: "description",
        content:
          "კიბერუსაფრთხოების თეორია ქართულად: Linux, ქსელები, nmap, ვებ-სისუსტეები, კრიპტოგრაფია და privilege escalation.",
      },
      { property: "og:title", content: "თეორია — ჰაქბოქსი" },
      {
        property: "og:description",
        content: `${allLessons.length} გაკვეთილი ჰაკინგის საფუძვლებიდან ინციდენტებსა და პროფესიამდე.`,
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Theory,
});

const icons = {
  shield: Shield,
  terminal: Terminal,
  network: Network,
  radar: Radar,
  globe: Globe,
  key: Key,
  crown: Crown,
  eye: Eye,
};

function Theory() {
  const p = useProgress();
  return (
    <div>
      <h1 className="mb-1 text-3xl">თეორია</h1>
      <p className="mb-8 text-muted-foreground">
        გაიარე მოდულები თანმიმდევრობით. თითოეული გაკვეთილი გაძლევს XP-ს.
      </p>

      <div className="space-y-12">
        {modules.map((m, mi) => {
          const Icon = icons[m.icon] ?? BookOpen;
          return (
            <section key={m.id}>
              <div
                className="card3d mb-6 flex items-center gap-4 p-5 text-primary-foreground"
                style={{
                  background: "var(--primary)",
                  borderColor: "var(--primary-edge)",
                  boxShadow: "0 4px 0 var(--primary-edge)",
                }}
              >
                <Icon className="h-10 w-10 shrink-0" />
                <div>
                  <div className="text-xs font-black uppercase tracking-widest opacity-80">
                    მოდული {mi + 1}
                  </div>
                  <h2 className="text-xl leading-tight">{m.title}</h2>
                  <p className="text-sm opacity-90">{m.subtitle}</p>
                </div>
              </div>
              <div className="flex flex-col items-center gap-5">
                {m.lessons.map((l, i) => {
                  const done = p.lessons.includes(l.id);
                  const offset = [0, 56, 82, 56, 0, -56, -82, -56][i % 8]!;
                  return (
                    <Link
                      key={l.id}
                      to="/theory/$lessonId"
                      params={{ lessonId: l.id }}
                      className="group flex flex-col items-center"
                      style={{ transform: `translateX(${offset}px)` }}
                    >
                      <span className={`node3d ${done ? "done" : ""}`}>
                        {done ? (
                          <Check className="h-8 w-8" strokeWidth={4} />
                        ) : (
                          <BookOpen className="h-8 w-8" />
                        )}
                      </span>
                      <span className="mt-2 max-w-[11rem] text-center text-sm font-black leading-tight">
                        {l.title}
                      </span>
                      <span className="text-xs text-muted-foreground">{l.minutes} წთ</span>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
