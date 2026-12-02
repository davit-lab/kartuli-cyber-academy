import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { glossary, glossaryCats } from "@/data/glossary";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "ტერმინები — ჰაქბოქსი" },
      {
        name: "description",
        content:
          "კიბერუსაფრთხოების ტერმინების ქართული ლექსიკონი: exploit, payload, XSS, SQLi, privesc, SIEM და სხვა.",
      },
      { property: "og:title", content: "ტერმინები — ჰაქბოქსი" },
      { property: "og:description", content: "ჰაკინგისა და კიბერუსაფრთხოების ტერმინები ქართულად." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Terms,
});

function Terms() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("ყველა");
  const [open, setOpen] = useState<string | null>(null);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return glossary
      .filter(
        (t) =>
          (cat === "ყველა" || t.cat === cat) &&
          (!s ||
            t.term.toLowerCase().includes(s) ||
            t.ka.toLowerCase().includes(s) ||
            (t.en ?? "").toLowerCase().includes(s) ||
            (t.example ?? "").toLowerCase().includes(s)),
      )
      .sort((a, b) => a.term.localeCompare(b.term));
  }, [q, cat]);

  return (
    <div>
      <h1 className="mb-1 text-3xl">ტერმინები</h1>
      <p className="mb-6 text-muted-foreground">
        {glossary.length} ტერმინი. დააჭირე ბარათს, რომ გახსნა.
      </p>

      <div className="card3d mb-4 flex items-center gap-3 px-4 py-3">
        <Search className="h-5 w-5 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="მოძებნე: exploit, XSS, ჰეში..."
          className="w-full bg-transparent text-base font-bold outline-none placeholder:text-muted-foreground"
          aria-label="ტერმინის ძებნა"
        />
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {["ყველა", ...glossaryCats].map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`rounded-full border-2 px-4 py-1.5 text-sm font-black transition-colors ${cat === c ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary"}`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {list.map((t) => {
          const isOpen = open === t.term;
          return (
            <button
              key={t.term}
              onClick={() => setOpen(isOpen ? null : t.term)}
              className="card3d p-4 text-left"
              aria-expanded={isOpen}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-lg font-extrabold text-primary">{t.term}</span>
                  {t.en && <span className="text-xs font-bold text-muted-foreground">/{t.en}</span>}
                </div>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-black text-muted-foreground">
                  {t.cat}
                </span>
              </div>
              <p
                className={`mt-2 text-sm leading-relaxed text-foreground/85 ${isOpen ? "" : "line-clamp-2"}`}
              >
                {t.ka}
              </p>
              {isOpen && t.example && (
                <p className="mt-3 rounded-xl border-2 border-border bg-muted p-3 font-mono text-xs text-muted-foreground">
                  {t.example}
                </p>
              )}
            </button>
          );
        })}
      </div>
      {list.length === 0 && (
        <p className="mt-10 text-center text-muted-foreground">ვერაფერი მოიძებნა.</p>
      )}
    </div>
  );
}
