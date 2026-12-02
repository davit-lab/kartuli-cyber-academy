import { beforeEach, describe, expect, it } from "vitest";
import { avatars, DEFAULT_AVATAR_ID } from "@/data/avatars";
import type { Progress } from "@/lib/progress";
import { addXp, buyAvatar, equipAvatar, resetProgress } from "@/lib/progress";

const state = () => JSON.parse(window.localStorage.getItem("hakerka-progress-v1")!) as Progress;

describe("Avatar shop", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetProgress();
  });

  it("has unique avatar ids and non-negative costs", () => {
    expect(new Set(avatars.map((a) => a.id)).size).toBe(avatars.length);
    for (const a of avatars) expect(a.cost).toBeGreaterThanOrEqual(0);
  });

  it("starts with the default avatar owned", () => {
    expect(state().avatar).toBe(DEFAULT_AVATAR_ID);
    expect(state().ownedAvatars).toContain(DEFAULT_AVATAR_ID);
  });

  it("does not buy without enough XP", () => {
    expect(buyAvatar("ghost")).toBe(false);
    expect(state().xp).toBe(0);
    expect(state().ownedAvatars).not.toContain("ghost");
  });

  it("spends XP, owns, and equips the bought avatar", () => {
    addXp(200);
    expect(buyAvatar("ghost")).toBe(true);
    expect(state().xp).toBe(80);
    expect(state().ownedAvatars).toContain("ghost");
    expect(state().avatar).toBe("ghost");
  });

  it("does not charge twice for the same avatar", () => {
    addXp(200);
    expect(buyAvatar("ghost")).toBe(true);
    expect(buyAvatar("ghost")).toBe(false);
    expect(state().xp).toBe(80);
  });

  it("equips only owned avatars", () => {
    addXp(500);
    expect(equipAvatar("ninja")).toBe(false);
    expect(buyAvatar("ninja")).toBe(true);
    expect(equipAvatar("hoodie")).toBe(true);
    expect(state().avatar).toBe("hoodie");
    expect(equipAvatar("ninja")).toBe(true);
    expect(state().avatar).toBe("ninja");
  });
});
