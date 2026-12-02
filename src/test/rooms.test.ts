import { describe, expect, it } from "vitest";
import { getLab } from "@/data/labs";
import { interactiveLabs, interactiveRooms } from "@/data/labs-interactive";
import { getRoom, rooms } from "@/data/rooms";
import { getTarget } from "@/data/targets";

describe("Guided rooms", () => {
  it("has five unique rooms with matching labs and targets", () => {
    expect(rooms).toHaveLength(5);
    expect(new Set(rooms.map((r) => r.id)).size).toBe(rooms.length);
    for (const room of rooms) {
      expect(getLab(room.labId)).toBeDefined();
      expect(getTarget(room.targetId)).toBeDefined();
      expect(getRoom(room.labId)).toBe(room);
    }
  });

  it("covers all five phases in every room", () => {
    for (const room of rooms) {
      expect(new Set(room.steps.map((s) => s.phase))).toEqual(
        new Set(["theory", "recon", "exploit", "flag", "defense"]),
      );
      expect(room.steps).toHaveLength(5);
    }
  });

  it("maps every step to a real lab task", () => {
    for (const room of rooms) {
      const lab = getLab(room.labId)!;
      for (const step of room.steps) {
        expect(lab.tasks.some((t) => t.id === step.taskId)).toBe(true);
        expect(step.xp).toBeGreaterThan(0);
      }
    }
  });

  it("uses the target secret as the flag answer", () => {
    for (const room of rooms) {
      const lab = getLab(room.labId)!;
      const target = getTarget(room.targetId)!;
      const flagStep = room.steps.find((s) => s.phase === "flag")!;
      const task = lab.tasks.find((t) => t.id === flagStep.taskId)!;
      expect(task.answer).toContain(target.secretFlag);
    }
  });

  it("includes secure/insecure code for every defense step", () => {
    for (const room of rooms) {
      const defense = room.steps.find((s) => s.phase === "defense")!.defense;
      expect(defense).toBeDefined();
      expect(defense!.insecure.length).toBeGreaterThan(20);
      expect(defense!.secure.length).toBeGreaterThan(20);
      expect(defense!.note.length).toBeGreaterThan(10);
    }
  });

  it("keeps the four interactive rooms aligned with the new target specs", () => {
    expect(interactiveRooms.map((r) => r.targetId)).toEqual([
      "bankcorp",
      "socialblog",
      "shopmart",
      "netmon",
    ]);
    expect(interactiveLabs.map((l) => l.ip)).toEqual([
      "http://bankcorp.local",
      "http://socialpulse.org",
      "http://shopmart.internal",
      "http://10.10.10.25",
    ]);
    expect(getLab("bankcorp-sqli")!.tasks.find((t) => t.id === "flag")!.answer).toContain(
      "FLAG{sql_1nj3ct10n_m4st3r}",
    );
    expect(getLab("socialblog-xss")!.tasks.find((t) => t.id === "flag")!.answer).toContain(
      "FLAG{xss_c00k1e_st0l3n_pr0}",
    );
    expect(getLab("shopmart-idor")!.tasks.find((t) => t.id === "flag")!.answer).toContain(
      "FLAG{1d0r_br0k3n_0bj3ct_4cc3ss}",
    );
    expect(getLab("netmon-rce")!.tasks.find((t) => t.id === "flag")!.answer).toContain(
      "FLAG{rce_c0mm4nd_1nj3ct10n}",
    );
    expect(getLab("admin-gate")!.tasks.find((t) => t.id === "flag")!.answer).toContain(
      "FLAG{brut3_f0rc3_r4t3_l1m1t_byp4ss}",
    );
  });
});
