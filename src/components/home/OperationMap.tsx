import { Check, Pin } from "lucide-react";

interface MapNode {
  chapter: string;
  title: string;
  target: string;
  done: boolean;
}

const tilt = ["ops-board-card-a", "ops-board-card-b", "ops-board-card-c", "ops-board-card-d"];

export function OperationMap({
  nodes,
  completed,
  total,
  title,
}: {
  nodes: MapNode[];
  completed: number;
  total: number;
  title: string;
}) {
  return (
    <div className="ops-board">
      <div className="ops-board-head">
        <span className="ops-board-file">CASE FILE / {title}</span>
        <span className={`ops-board-stamp ${completed === total ? "ops-board-stamp-done" : ""}`}>
          {completed === total ? "CLOSED" : "OPEN"}
        </span>
      </div>
      <div className="ops-board-sheet">
        <svg
          viewBox="0 0 420 260"
          className="ops-board-string"
          aria-hidden="true"
          preserveAspectRatio="none"
        >
          <path
            d="M 42 58 C 120 96, 198 18, 286 62 S 382 142, 318 206"
            fill="none"
            className="stroke-primary/65"
            strokeWidth="2"
            strokeDasharray="6 5"
          />
          <path
            d="M 286 62 C 250 118, 206 144, 118 196"
            fill="none"
            className="stroke-muted-foreground/45"
            strokeWidth="1.5"
            strokeDasharray="3 6"
          />
        </svg>
        {nodes.slice(0, 4).map((node, i) => (
          <div
            key={node.chapter}
            className={`ops-board-card ${tilt[i] ?? ""} ${node.done ? "ops-board-card-done" : ""}`}
          >
            <span className="ops-board-tape" />
            <span className="ops-board-pin">
              <Pin className="h-3 w-3" />
            </span>
            <span className="ops-board-chapter">{node.chapter}</span>
            <span className="min-w-0 flex-1">
              <strong className="block truncate text-sm font-black">{node.title}</strong>
              <span className="mt-1 block truncate font-mono text-[9px] text-muted-foreground">
                {node.target}
              </span>
            </span>
            <span className="ops-board-state">
              {node.done ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              )}
              {node.done ? "დამუშავებულია" : "ღია"}
            </span>
          </div>
        ))}
        <p className="ops-board-note">ჯერ კვალი, შემდეგ შეტევა.</p>
      </div>
      <div className="ops-board-foot">
        <span>HAND-CHECKED ROUTE</span>
        <span>
          {String(completed).padStart(2, "0")}/{String(total).padStart(2, "0")} CLEARED
        </span>
      </div>
    </div>
  );
}
