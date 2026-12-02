import { Send, TerminalSquare } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { TargetDefinition } from "@/data/types";
import { runWorkbenchCommand, suggestCommand } from "@/lib/workbenchTerminal";

interface Props {
  target: TargetDefinition;
  path: string;
  onNavigate: (path: string) => void;
}

export const AttackerTerminal = ({ target, path, onNavigate }: Props) => {
  const [lines, setLines] = useState<string[]>([
    "Kali GNU/Linux 2026.1 · ავტორიზებული სასწავლო გარემო",
    `მიზანი: ${target.domain} · ${target.kind}`,
    "ბრძანებების სიისთვის აკრიფე help",
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const endRef = useRef<HTMLDivElement>(null);
  const suggestion = suggestCommand(input);

  useEffect(() => endRef.current?.scrollIntoView({ block: "end" }), [lines]);

  const execute = (value = input) => {
    const command = value.trim();
    if (!command) return;
    const result = runWorkbenchCommand(target, command);
    setHistory((items) => [...items, command]);
    setHistoryIndex(-1);
    setInput("");
    if (result.out === "__CLEAR__") {
      setLines([]);
      return;
    }
    setLines((items) => [...items, `attacker@workbench:~$ ${command}`, result.out]);
    if (result.path) onNavigate(result.path);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Tab" && suggestion) {
      e.preventDefault();
      setInput(`${suggestion} `);
      return;
    }
    if (e.key === "ArrowUp" && history.length) {
      e.preventDefault();
      const next = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(next);
      setInput(history[history.length - 1 - next] ?? "");
      return;
    }
    if (e.key === "ArrowDown" && historyIndex >= 0) {
      e.preventDefault();
      const next = historyIndex - 1;
      setHistoryIndex(next);
      setInput(next < 0 ? "" : (history[history.length - 1 - next] ?? ""));
    }
  };

  const quickCommands = [
    "help",
    `nmap ${target.domain}`,
    `curl http://${target.domain}/robots.txt`,
    "cat /var/secret/flag.txt",
  ];

  return (
    <div className="card3d overflow-hidden !bg-background">
      <div className="flex items-center justify-between border-b-2 border-border bg-secondary px-3 py-2">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary">
          <TerminalSquare className="h-4 w-4" /> Kali Terminal
        </div>
        <span className="font-mono text-[10px] text-muted-foreground">{target.domain}</span>
      </div>
      <div className="max-h-[30rem] min-h-[24rem] overflow-auto p-3 font-mono text-xs leading-relaxed text-success">
        {lines.map((line, i) => (
          <pre key={`${i}-${line.slice(0, 16)}`} className="whitespace-pre-wrap break-words">
            {line}
          </pre>
        ))}
        <div ref={endRef} />
      </div>
      <div className="border-t border-border bg-background px-3 py-2">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {quickCommands.map((command) => (
            <button
              key={command}
              type="button"
              onClick={() => execute(command)}
              className="btn3d !px-2 !py-1 !text-[10px]"
            >
              {command}
            </button>
          ))}
        </div>
        {suggestion ? (
          <p className="mb-1 font-mono text-[10px] text-muted-foreground">Tab: {suggestion}</p>
        ) : null}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            execute();
          }}
          className="flex items-center gap-2 font-mono text-xs"
        >
          <span className="shrink-0 text-primary">attacker@workbench:~{path}$</span>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="ტერმინალის ბრძანება"
            spellCheck={false}
            autoComplete="off"
            autoFocus
            className="min-w-0 flex-1 bg-transparent text-success outline-none"
            placeholder="help"
          />
          <button type="submit" className="browser-button" aria-label="ბრძანების გაგზავნა">
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
