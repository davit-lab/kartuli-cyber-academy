import { describe, expect, it } from "vitest";
import { getTarget } from "@/data/targets";
import { runWorkbenchCommand, suggestCommand } from "@/lib/workbenchTerminal";

const target = getTarget("netmon")!;

describe("Attacker workbench terminal", () => {
  it("prints command help and target information", () => {
    expect(runWorkbenchCommand(target, "help").out).toContain("ხელმისაწვდომი ბრძანებები");
    expect(runWorkbenchCommand(target, "whoami").out).toContain("attacker");
    expect(runWorkbenchCommand(target, "nmap 10.10.10.25").out).toContain("80/tcp   open   http");
  });

  it("returns a navigable path from curl", () => {
    const result = runWorkbenchCommand(target, "curl http://10.10.10.25/robots.txt");
    expect(result.path).toBe("/robots.txt");
    expect(result.out).toContain("200 OK");
  });

  it("simulates recon file reads", () => {
    expect(runWorkbenchCommand(target, "cat /etc/passwd").out).toContain("root:x:0:0");
    expect(runWorkbenchCommand(target, "grep DEBUG notes.md").out).toContain("DEBUG_SQL=on");
  });

  it("handles clear and unknown commands", () => {
    expect(runWorkbenchCommand(target, "clear").out).toBe("__CLEAR__");
    expect(runWorkbenchCommand(target, "nope").out).toContain("command not found");
  });

  it("suggests terminal completions", () => {
    expect(suggestCommand("nm")).toBe("nmap");
    expect(suggestCommand("cur")).toBe("curl");
    expect(suggestCommand("zzz")).toBe("");
  });
});
