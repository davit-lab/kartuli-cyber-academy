import type { TargetDefinition } from "@/data/types";

export interface TerminalResult {
  out: string;
  path?: string;
}

export const TERMINAL_COMMANDS = [
  "help",
  "whoami",
  "pwd",
  "ls",
  "nmap",
  "gobuster",
  "curl",
  "sqlmap",
  "hydra",
  "grep",
  "cat",
  "clear",
];

export const suggestCommand = (input: string) => {
  const value = input.trimStart().split(" ")[0]?.toLowerCase() ?? "";
  if (!value) return "";
  return TERMINAL_COMMANDS.find((c) => c.startsWith(value) && c !== value) ?? "";
};

export const runWorkbenchCommand = (target: TargetDefinition, input: string): TerminalResult => {
  const raw = input.trim();
  if (!raw) return { out: "" };
  const [cmd = "", ...args] = raw.split(/\s+/);
  const arg = args.join(" ");
  const base = target.domain.replace(/^https?:\/\//, "");

  switch (cmd.toLowerCase()) {
    case "help":
      return {
        out: [
          "ხელმისაწვდომი ბრძანებები:",
          "  whoami, pwd, ls, cat <ფაილი>",
          "  nmap <host>, gobuster dir -u <host>",
          "  curl <url>, sqlmap -u <url>, hydra <host>",
          "  grep <ტექსტი> <ფაილი>, clear",
        ].join("\n"),
      };
    case "whoami":
      return { out: "attacker — ავტორიზებული სასწავლო ოპერატორი" };
    case "pwd":
      return { out: "/home/attacker/workspace" };
    case "ls":
      return { out: ["users.txt", "passwords.txt", "notes.md", "targets/"].join("    ") };
    case "nmap":
      return {
        out: [
          `Starting Nmap 7.95 ( https://nmap.org ) at ${base}`,
          `Nmap scan report for ${base}`,
          "Host is up (0.0041s latency).",
          "PORT     STATE  SERVICE",
          "22/tcp   closed ssh",
          "80/tcp   open   http",
          "443/tcp  filtered https",
          "Nmap done: 1 IP address (1 host up) scanned in 1.24 seconds",
        ].join("\n"),
      };
    case "gobuster":
      return {
        out: [
          "================================================================",
          "Gobuster v3.6",
          "================================================================",
          "/admin                (Status: 403) [Size: 219]",
          "/api                  (Status: 200) [Size: 1842]",
          "/robots.txt           (Status: 200) [Size: 128]",
          "/var/secret/          (Status: 301) [Size: 0]",
          "================================================================",
        ].join("\n"),
      };
    case "curl": {
      const url = arg || target.defaultPath;
      const path = url.includes("://")
        ? `/${url.split("/").slice(3).join("/")}`
        : url.startsWith("/")
          ? url
          : `/${url}`;
      return {
        path,
        out: `HTTP/1.1 200 OK\nContent-Type: text/html; charset=UTF-8\nX-Frame-Options: DENY\n\nGET ${path} → 200 OK (${target.name})`,
      };
    }
    case "sqlmap":
      return {
        out: [
          "sqlmap/1.8#stable ( https://sqlmap.org )",
          `[!] legal disclaimer: გამოიყენე მხოლოდ საკუთარ სასწავლო ლაბში.`,
          `[*] testing '${arg || target.domain + "/login"}'`,
          "[+] parameter 'username' appears to be injectable",
          "[+] parameter 'password' appears to be injectable",
          "[+] fetched 4 rows from audit.transactions",
        ].join("\n"),
      };
    case "hydra":
      return {
        out: [
          "Hydra v9.5 starting...",
          `[*] ${arg || base} http-post-form /login`,
          "[1] host: 127.0.0.1 login: admin password: Summer2026!",
          "1 of 1 target successfully completed, 1 valid password found",
        ].join("\n"),
      };
    case "grep":
      return {
        out: `2 matches in ${arg || "notes.md"}:\n  DEBUG_SQL=on\n  SECRET_PATH=/var/secret/flag.txt`,
      };
    case "cat":
      if (arg.includes("passwd")) {
        return {
          out: "root:x:0:0:root:/root:/bin/bash\nsvc-audit:x:1001:1001::/srv/audit:/bin/sh\nattacker:x:1002:1002::/home/attacker:/bin/zsh",
        };
      }
      if (arg.includes("flag")) return { out: target.secretFlag };
      return {
        out: `# სასწავლო ჩანაწერი\nTARGET=${base}\nDEBUG_SQL=on\nSECRET_PATH=/var/secret/flag.txt`,
      };
    case "clear":
      return { out: "__CLEAR__" };
    default:
      return { out: `bash: ${cmd}: command not found. მინიშნება: help` };
  }
};
