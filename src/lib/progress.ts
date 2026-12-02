import { useSyncExternalStore } from "react";
import { DEFAULT_AVATAR_ID, getAvatar } from "@/data/avatars";
import { campaign, rankForXp } from "@/data/story";

export interface Progress {
  xp: number;
  lessons: string[];
  tasks: string[]; // "labId:taskId"
  quiz: Record<string, number>; // best score % per category
  lastDay: string;
  streak: number;
  combo: number;
  bestCombo: number;
  avatar: string;
  ownedAvatars: string[];
}

const KEY = "hakerka-progress-v1";
const EMPTY: Progress = {
  xp: 0,
  lessons: [],
  tasks: [],
  quiz: {},
  lastDay: "",
  streak: 0,
  combo: 0,
  bestCombo: 0,
  avatar: DEFAULT_AVATAR_ID,
  ownedAvatars: [DEFAULT_AVATAR_ID],
};

let cache: Progress = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function today() {
  return new Date().toISOString().slice(0, 10);
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Progress>;
      const owned = Array.isArray(parsed.ownedAvatars)
        ? parsed.ownedAvatars.filter(
            (id): id is string => typeof id === "string" && !!getAvatar(id),
          )
        : [];
      const ownedAvatars = Array.from(new Set([DEFAULT_AVATAR_ID, ...owned]));
      const active =
        typeof parsed.avatar === "string" && ownedAvatars.includes(parsed.avatar)
          ? parsed.avatar
          : DEFAULT_AVATAR_ID;
      cache = { ...EMPTY, ...parsed, ownedAvatars, avatar: active };
    }
  } catch {
    cache = EMPTY;
  }
}

function commit(next: Progress) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

function touchStreak(p: Progress): Progress {
  const t = today();
  if (p.lastDay === t) return p;
  const y = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  return { ...p, lastDay: t, streak: p.lastDay === y ? p.streak + 1 : 1 };
}

export const comboMultiplier = (combo: number) =>
  combo >= 10 ? 5 : combo >= 5 ? 3 : combo >= 2 ? 2 : 1;

export function registerCorrect() {
  load();
  const combo = cache.combo + 1;
  const multiplier = comboMultiplier(combo);
  commit(
    touchStreak({
      ...cache,
      combo,
      bestCombo: Math.max(cache.bestCombo, combo),
    }),
  );
  return multiplier;
}

export function breakCombo() {
  load();
  if (cache.combo === 0) return;
  commit({ ...cache, combo: 0 });
}

export function addXp(n: number) {
  load();
  commit(touchStreak({ ...cache, xp: cache.xp + n }));
}

export function buyAvatar(id: string) {
  load();
  const avatar = getAvatar(id);
  if (!avatar || cache.ownedAvatars.includes(id) || cache.xp < avatar.cost) return false;
  commit(
    touchStreak({
      ...cache,
      xp: cache.xp - avatar.cost,
      ownedAvatars: [...cache.ownedAvatars, id],
      avatar: id,
    }),
  );
  return true;
}

export function equipAvatar(id: string) {
  load();
  if (!getAvatar(id) || !cache.ownedAvatars.includes(id) || cache.avatar === id) return false;
  commit({ ...cache, avatar: id });
  return true;
}

export function completeLesson(id: string, xp: number) {
  load();
  if (cache.lessons.includes(id)) return false;
  commit(touchStreak({ ...cache, lessons: [...cache.lessons, id], xp: cache.xp + xp }));
  return true;
}

export function solveTask(labId: string, taskId: string, xp: number) {
  load();
  const k = `${labId}:${taskId}`;
  if (cache.tasks.includes(k)) return false;
  commit(touchStreak({ ...cache, tasks: [...cache.tasks, k], xp: cache.xp + xp }));
  return true;
}

export function saveQuiz(cat: string, pct: number, xp: number) {
  load();
  const best = Math.max(cache.quiz[cat] ?? 0, pct);
  commit(touchStreak({ ...cache, quiz: { ...cache.quiz, [cat]: best }, xp: cache.xp + xp }));
}

export function resetProgress() {
  load();
  commit(EMPTY);
}

function subscribe(cb: () => void) {
  load();
  listeners.add(cb);
  // pick up persisted data after hydration
  cb();
  return () => {
    listeners.delete(cb);
  };
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return cache;
    },
    () => EMPTY,
  );
}

export const levelOf = (xp: number) => Math.floor(xp / 150) + 1;
export const levelProgress = (xp: number) => (xp % 150) / 150;
export const LEVEL_NAMES = campaign.ranks.map((r) => r.name);
export const levelName = (xp: number) => rankForXp(xp).name;
