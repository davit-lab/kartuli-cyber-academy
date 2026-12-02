import { ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ComboBadge, MascotStage, PwnedBanner } from "@/components/GameEffects";
import type { Lab, Room } from "@/data/types";
import { comboMultiplier, useProgress } from "@/lib/progress";
import { AttackerWorkbench } from "./AttackerWorkbench";
import { RoomPanel } from "./RoomPanel";

export const RoomWorkbench = ({ room, lab }: { room: Room; lab: Lab }) => {
  const p = useProgress();
  const [celebrate, setCelebrate] = useState(false);
  const hadAllRef = useRef(false);

  const allSolved = lab.tasks.every((t) => p.tasks.includes(`${lab.id}:${t.id}`));
  useEffect(() => {
    if (allSolved && !hadAllRef.current) {
      setCelebrate(true);
      const timer = window.setTimeout(() => setCelebrate(false), 3200);
      hadAllRef.current = true;
      return () => window.clearTimeout(timer);
    }
    if (!allSolved) hadAllRef.current = false;
    return undefined;
  }, [allSolved]);

  return (
    <div>
      <Link
        to="/practice"
        className="mb-4 inline-flex items-center gap-1 text-sm font-black uppercase tracking-wide text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> ლაბები
      </Link>
      <div className="card3d mb-4 flex flex-wrap items-center justify-between gap-4 p-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-destructive/15 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-destructive">
              {room.severity}
            </span>
            <span className="rounded-full bg-primary/15 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-primary">
              {room.owasp}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-black">{room.title}</h1>
          <p className="text-sm text-muted-foreground">{room.subtitle}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <ComboBadge combo={p.combo} multiplier={comboMultiplier(p.combo)} />
          <MascotStage
            mood={allSolved ? "pwned" : "happy"}
            line={
              allSolved
                ? "ოთახი დასრულებულია!"
                : "მარცხენა პანელი გიძღვება, მარჯვენა — შეტექვის მაგიდა."
            }
            dancing={allSolved}
            size={64}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(20rem,0.86fr)_minmax(0,1.5fr)]">
        <RoomPanel room={room} lab={lab} />
        <AttackerWorkbench room={room} lab={lab} />
      </div>

      {celebrate ? <PwnedBanner title={room.title} /> : null}
    </div>
  );
};
