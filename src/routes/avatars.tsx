import { createFileRoute } from "@tanstack/react-router";
import { Check, Lock, ShoppingBag, Zap } from "lucide-react";
import { toast } from "sonner";
import { Mascot } from "@/components/Mascot";
import { avatars, getAvatar } from "@/data/avatars";
import type { Avatar } from "@/data/types";
import { buyAvatar, equipAvatar, useProgress } from "@/lib/progress";

export const Route = createFileRoute("/avatars")({
  head: () => ({
    meta: [
      { title: "ავატარები — ჰაქბოქსი" },
      {
        name: "description",
        content: "ავატარების მაღაზია: შეიძინე ახალი გამოსახულებები XP-ით და ჩაიცვი ისინი.",
      },
      { property: "og:title", content: "ავატარები — ჰაქბოქსი" },
      {
        property: "og:description",
        content: "ჰაკის ავატარები, რომლებიც XP-ით იყიდება.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AvatarShop,
});

function AvatarShop() {
  const p = useProgress();
  const active = getAvatar(p.avatar);

  const buy = (a: Avatar) => {
    if (buyAvatar(a.id)) toast.success(`${a.name} შეძენილია — -${a.cost} XP`);
    else toast.error("არ გაქვს საკმარისი XP");
  };

  const equip = (a: Avatar) => {
    if (equipAvatar(a.id)) toast.success(`${a.name} აქტიური ავატარია`);
  };

  return (
    <div>
      <h1 className="mb-1 text-3xl">ავატარების მაღაზია</h1>
      <p className="mb-6 text-muted-foreground">
        შეიძინე ახალი გამოსახულება XP-ით და ჩაიცვი მას. აქტიური: {active?.name ?? "Hoodie ჰაკი"}.
      </p>

      <div className="card3d mb-6 flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <Mascot size={64} variant={active?.variant ?? "hoodie"} />
          <div>
            <div className="text-lg font-black">{active?.name ?? "Hoodie ჰაკი"}</div>
            <div className="text-sm text-muted-foreground">{active?.tag ?? "უფასო"}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-full border-2 border-primary px-4 py-1.5 font-black text-primary">
          <Zap className="h-5 w-5" /> {p.xp} XP
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {avatars.map((a) => {
          const owned = p.ownedAvatars.includes(a.id);
          const isActive = p.avatar === a.id;
          const affordable = p.xp >= a.cost;
          return (
            <div
              key={a.id}
              className={`card3d flex flex-col p-4 ${isActive ? "border-success" : ""}`}
            >
              <div className="mb-3 grid place-items-center rounded-3xl bg-secondary py-3">
                <Mascot size={92} variant={a.variant} />
              </div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-lg font-black">{a.name}</span>
                <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-black text-primary">
                  {a.tag}
                </span>
              </div>
              <p className="mb-4 flex-1 text-sm text-muted-foreground">{a.desc}</p>
              <div className="mb-3 flex items-center gap-2 font-mono text-sm font-black text-warning">
                {owned ? <Check className="h-4 w-4 text-success" /> : <Zap className="h-4 w-4" />}
                {owned ? "შეძენილია" : `${a.cost} XP`}
              </div>
              {isActive ? (
                <button disabled className="btn3d btn-green btn-block !opacity-70">
                  აქტიურია
                </button>
              ) : owned ? (
                <button onClick={() => equip(a)} className="btn3d btn-primary btn-block">
                  ჩაცმა
                </button>
              ) : (
                <button
                  onClick={() => buy(a)}
                  disabled={!affordable}
                  className="btn3d btn-primary btn-block"
                >
                  {affordable ? (
                    <span className="inline-flex items-center gap-2">
                      <ShoppingBag className="h-4 w-4" /> ყიდვა
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2">
                      <Lock className="h-4 w-4" /> +{a.cost - p.xp} XP
                    </span>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
