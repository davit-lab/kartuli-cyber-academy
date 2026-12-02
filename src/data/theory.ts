import { theoryA } from "./theory-a";
import { theoryB } from "./theory-b";
import { theoryC } from "./theory-c";
import { theoryD } from "./theory-d";
import type { Lesson, Module } from "./types";

export const modules: Module[] = [...theoryA, ...theoryB, ...theoryC, ...theoryD];
export const allLessons: { lesson: Lesson; module: Module }[] = modules.flatMap((m) =>
  m.lessons.map((lesson) => ({ lesson, module: m })),
);
export const findLesson = (id: string) => allLessons.find((x) => x.lesson.id === id);
