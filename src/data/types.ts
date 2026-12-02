export type Block =
  | { t: "h"; x: string }
  | { t: "p"; x: string }
  | { t: "code"; x: string }
  | { t: "tip"; x: string }
  | { t: "warn"; x: string }
  | { t: "info"; x: string }
  | { t: "ul"; items: string[] }
  | {
      t: "diagram";
      title: string;
      steps: { id: string; label: string; title: string; text: string }[];
    };

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  blocks: Block[];
}

export interface Module {
  id: string;
  title: string;
  subtitle: string;
  icon: "shield" | "terminal" | "network" | "radar" | "globe" | "key" | "crown" | "eye";
  lessons: Lesson[];
}

export interface Term {
  term: string;
  ka: string;
  cat: string;
  en?: string;
  example?: string;
}

export interface CampaignRank {
  xp: number;
  name: string;
  codename: string;
  brief: string;
}

export interface CampaignMission {
  labId: string;
  chapter: string;
  title: string;
  briefing: string;
  target: string;
}

export interface Campaign {
  name: string;
  subtitle: string;
  briefing: string;
  ranks: CampaignRank[];
  missions: CampaignMission[];
  mascotLines: { mood: "happy" | "sad" | "wow"; text: string }[];
}

export type AvatarVariant = "hoodie" | "ghost" | "visor" | "ninja" | "admin" | "cyber" | "legend";

export interface Avatar {
  id: string;
  name: string;
  desc: string;
  cost: number;
  variant: AvatarVariant;
  tag: string;
}

export interface Question {
  id: string;
  cat: string;
  type: "choice" | "type";
  q: string;
  options?: string[];
  /** choice: index of right option; type: accepted answers (lowercase) */
  answer: number | string[];
  explain: string;
}

export interface LabTask {
  id: string;
  q: string;
  answer: string[];
  hint: string;
  xp: number;
}

export interface LabRule {
  re: RegExp;
  out: string;
  ctx?: string[];
  need?: string[];
  not?: string[];
  set?: string[];
  goto?: string;
}

export interface Lab {
  id: string;
  title: string;
  difficulty: "მარტივი" | "საშუალო" | "რთული";
  kind: string;
  ip: string;
  story: string;
  startCtx: string;
  prompts: Record<string, string>;
  intro: string;
  helpText: string;
  tasks: LabTask[];
  rules: LabRule[];
}

export type TargetId = "bankcorp" | "socialblog" | "shopmart" | "netmon" | "admingate";

export interface TargetSeedUser {
  username: string;
  password: string;
  role: string;
  balance?: string;
}

export interface TargetSeedInvoice {
  id: string;
  customer: string;
  file: string;
  secret?: string;
}

export interface TargetPage {
  path: string;
  title: string;
  lead: string;
  body: string[];
  comment?: string;
}

export interface TargetDefinition {
  id: TargetId;
  name: string;
  domain: string;
  tagline: string;
  kind: string;
  defaultPath: string;
  pages: TargetPage[];
  users: TargetSeedUser[];
  invoices: TargetSeedInvoice[];
  passwords: string[];
  secretFlag: string;
  source: string;
  robots: string;
}

export type RoomPhase = "theory" | "recon" | "exploit" | "flag" | "defense";

export interface RoomStep {
  id: string;
  taskId: string;
  phase: RoomPhase;
  title: string;
  goal: string;
  briefing: string;
  instructions: string[];
  hint: string;
  expected: string;
  xp: number;
  defense?: {
    language: "Python" | "Node.js" | "PHP";
    insecure: string;
    secure: string;
    note: string;
  };
}

export interface Room {
  id: string;
  labId: string;
  targetId: TargetId;
  title: string;
  subtitle: string;
  objective: string;
  owasp: string;
  severity: "კრიტიკული" | "მაღალი" | "საშუალო";
  prerequisites: string[];
  tools: string[];
  steps: RoomStep[];
}

export type SimTone = "primary" | "success" | "warning" | "danger" | "info";

export interface SimAction {
  id: string;
  label: string;
  tone?: SimTone;
  request: string;
  response: string;
  reveal?: string;
  flag?: string;
  sets?: string[];
  needs?: string[];
  toPage?: string;
}

export interface SimField {
  name: string;
  label: string;
  type?: "text" | "email" | "password" | "number" | "file";
  placeholder?: string;
  value?: string;
}

export type SimWidget =
  | { t: "hero"; title: string; text: string; badge?: string; actions?: SimAction[] }
  | { t: "notice"; title: string; text: string; tone?: SimTone }
  | {
      t: "panel";
      title: string;
      text?: string;
      items?: string[];
      code?: string;
      actions?: SimAction[];
    }
  | {
      t: "form";
      title: string;
      text?: string;
      fields: SimField[];
      submit: SimAction;
      note?: string;
    }
  | { t: "table"; title: string; columns: string[]; rows: string[][] }
  | {
      t: "inbox";
      title: string;
      messages: {
        id: string;
        from: string;
        subject: string;
        time: string;
        body: string;
        tags?: string[];
        actions: SimAction[];
      }[];
    }
  | { t: "chat"; title: string; lines: { who: string; text: string }[]; actions: SimAction[] }
  | {
      t: "products";
      title: string;
      items: { id: string; name: string; desc: string; price: string; actions: SimAction[] }[];
    };

export interface SimPage {
  id: string;
  path: string;
  title: string;
  lead?: string;
  widgets: SimWidget[];
}

export interface SimSite {
  id: string;
  name: string;
  domain: string;
  tagline: string;
  kind: string;
  icon: "bank" | "mail" | "shop";
  theme: SimTone;
  homePage: string;
  pages: SimPage[];
  tasks: LabTask[];
}

export const b = {
  h: (x: string): Block => ({ t: "h", x }),
  p: (x: string): Block => ({ t: "p", x }),
  code: (x: string): Block => ({ t: "code", x: x.replace(/^\n/, "").replace(/\n$/, "") }),
  tip: (x: string): Block => ({ t: "tip", x }),
  warn: (x: string): Block => ({ t: "warn", x }),
  info: (x: string): Block => ({ t: "info", x }),
  ul: (...items: string[]): Block => ({ t: "ul", items }),
  diagram: (
    title: string,
    steps: { id: string; label: string; title: string; text: string }[],
  ): Block => ({ t: "diagram", title, steps }),
};
