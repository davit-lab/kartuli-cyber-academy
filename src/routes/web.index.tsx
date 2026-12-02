import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Building2, Flag, Mail, ShoppingBag } from "lucide-react";
import { sites } from "@/data/sites";
import { useProgress } from "@/lib/progress";

export const Route = createFileRoute("/web/")({
  head: () => ({
    meta: [
      { title: "ვებ-სიმულატორი — ჰაქბოქსი" },
      {
        name: "description",
        content:
          "რეალისტური ტრენინგული ვებსაიტები ფიშინგის, CSRF-ის, XSS-ის და IDOR-ის უსაფრთხოდ სავარჯიშოდ.",
      },
      { property: "og:title", content: "ვებ-სიმულატორი — ჰაქბოქსი" },
      {
        property: "og:description",
        content: "ივარჯიშე რეალისტურ ვებ-გარემოში რეალური მონაცემების გარეშე.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WebIndex,
});

const icons = { bank: Building2, mail: Mail, shop: ShoppingBag };

function WebIndex() {
  const p = useProgress();
  return (
    <div>
      <h1 className="mb-1 text-3xl">ვებ-სიმულატორი</h1>
      <p className="mb-3 max-w-3xl text-muted-foreground">
        გახსენი ტრენინგული საიტი, დააჭირე ბმულებს და უყურე მოთხოვნა-პასუხებს რეალურ დროში. ყველა
        დომენი რეზერვირებულია ვარჯიშისთვის და არანაირ რეალურ სერვერს არ უკავშირდება.
      </p>
      <p className="mb-8 text-sm font-bold text-warning">
        ნუ შეიყვანთ ნამდვილ პაროლს, ბარათის ნომერს ან ერთჯერად კოდს — ფორმები მხოლოდ დემოა.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {sites.map((site) => {
          const Icon = icons[site.icon];
          const solved = site.tasks.filter((t) => p.tasks.includes(`${site.id}:${t.id}`)).length;
          const pct = (solved / site.tasks.length) * 100;
          return (
            <Link
              key={site.id}
              to="/web/$siteId"
              params={{ siteId: site.id }}
              className="card3d flex flex-col p-5"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="flex items-center gap-2 rounded-full border-2 border-border px-3 py-1 font-mono text-xs font-black text-muted-foreground">
                  <Icon className="h-4 w-4" /> {site.domain}
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-black ${site.theme === "success" ? "bg-success/20 text-success" : site.theme === "warning" ? "bg-warning/20 text-warning" : "bg-primary/20 text-primary"}`}
                >
                  {site.kind.split(" · ")[0]}
                </span>
              </div>
              <h2 className="text-2xl text-primary">{site.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{site.tagline}</p>
              <p className="mt-3 flex-1 text-sm font-bold text-foreground/85">{site.kind}</p>
              <div className="mt-5 flex items-center gap-3">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-success transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="flex items-center gap-1 text-sm font-black text-muted-foreground">
                  <Flag className="h-4 w-4 text-success" /> {solved}/{site.tasks.length}
                </span>
                <ArrowRight className="h-5 w-5 text-primary" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
