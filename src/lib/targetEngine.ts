import type { TargetDefinition } from "@/data/types";

export interface HttpExchange {
  id: string;
  method: string;
  path: string;
  headers: Record<string, string>;
  body: string;
  status: number;
  response: string;
  sql?: string;
  flag?: string;
  toast?: string;
}

export interface GateState {
  attempts: number;
  locked: boolean;
}

export interface RawRequest {
  method: string;
  path: string;
  headers: Record<string, string>;
  body: string;
}

const requestId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const exchange = (value: Omit<HttpExchange, "id">): HttpExchange => ({
  id: requestId(),
  ...value,
});

export const createGateState = (): GateState => ({ attempts: 0, locked: false });

const isSqlPayload = (value: string) => {
  const v = value.toLowerCase();
  return (
    v.includes("or 1=1") ||
    v.includes("or1=1") ||
    v.includes("' or") ||
    v.includes('" or') ||
    v.includes("or '1'='1") ||
    v.includes("union select") ||
    v.includes("admin' --") ||
    v.includes("--")
  );
};

const isXssPayload = (value: string) =>
  /<script|onerror\s*=|onload\s*=|javascript:/i.test(value) || value.includes("alert(");

const isCommandPayload = (value: string) => /[;|&]|\$\(/.test(value);

export const getTargetPage = (target: TargetDefinition, path: string) => {
  const exact = target.pages.find((p) => p.path === path);
  if (exact) return exact;
  const pathname = path.split("?")[0];
  return target.pages.find((p) => p.path.split("?")[0] === pathname);
};

const pageFor = getTargetPage;

export const pageResponse = (target: TargetDefinition, path: string) => {
  if (path === "/robots.txt") return target.robots;
  if (path === "/source") return target.source;
  const page = pageFor(target, path);
  if (!page) return `404 Not Found — ${path}\n${target.domain}`;
  return [
    `${page.title}`,
    page.lead,
    "",
    ...page.body.map((b) => `• ${b}`),
    ...(page.comment ? ["", `<!-- ${page.comment} -->`] : []),
  ].join("\n");
};

export const navigate = (
  target: TargetDefinition,
  path: string,
  method: string = "GET",
): HttpExchange => {
  const status = path === "/robots.txt" || path === "/source" || pageFor(target, path) ? 200 : 404;
  return exchange({
    method,
    path,
    headers: { Host: target.domain, "User-Agent": "Kali-Browser/2026.1" },
    body: "",
    status,
    response: pageResponse(target, path),
  });
};

export const bankLogin = (
  target: TargetDefinition,
  username: string,
  password: string,
): HttpExchange => {
  const sql = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
  const user = target.users.find((u) => u.username === username && u.password === password);
  const bypass = isSqlPayload(username) || isSqlPayload(password);
  const headers = { Host: target.domain, "Content-Type": "application/json" };
  const body = JSON.stringify({ username, password });
  if (bypass) {
    return exchange({
      method: "POST",
      path: "/api/login",
      headers,
      body,
      status: 200,
      response: [
        "HTTP/1.1 200 OK",
        "ავტორიზაცია გადაცილდა: SQL-პირობა ყოველთვის ჭეშმარიტია.",
        `შესრულებული SQL: ${sql}`,
        "როლი: Administrator",
        "admin | $1,450,200",
        "giorgi_k | $2,400",
        "nino_m | $850",
        "სააუდიტო ჩანაწერი:",
        target.secretFlag,
      ].join("\n"),
      sql,
      flag: target.secretFlag,
      toast: "SQL Injection: ავტორიზაცია გადაცილდა და ადმინის პანელი გაიხსნა",
    });
  }
  if (user) {
    return exchange({
      method: "POST",
      path: "/api/login",
      headers,
      body,
      status: 200,
      response: `HTTP/1.1 200 OK\nკეთილი იყოს შენი მობრძანება, ${user.username}!\nროლი: ${user.role}\nბალანსი: ${user.balance ?? "მიუწვდომელია"}\nშესრულებული SQL: ${sql}`,
      sql,
    });
  }
  return exchange({
    method: "POST",
    path: "/api/login",
    headers,
    body,
    status: 401,
    response: `HTTP/1.1 401 Unauthorized\nწვდომა უარყოფილია\nშესრულებული SQL: ${sql}`,
    sql,
  });
};

export const bankExport = (target: TargetDefinition, user: string): HttpExchange => {
  const attacked = isSqlPayload(user);
  return exchange({
    method: "GET",
    path: `/api/transactions?user=${encodeURIComponent(user)}`,
    headers: { Host: target.domain, Accept: "application/json" },
    body: "",
    status: 200,
    response: attacked
      ? `HTTP/1.1 200 OK\n[\n  { "owner": "admin", "balance": "1450200" },\n  { "owner": "audit", "note": "${target.secretFlag}" }\n]`
      : `HTTP/1.1 200 OK\n[\n  { "owner": "${user || "guest"}", "balance": "0" }\n]`,
    ...(attacked ? { flag: target.secretFlag } : {}),
  });
};

export const searchBlog = (target: TargetDefinition, query: string): HttpExchange => {
  const attacked = isXssPayload(query);
  return exchange({
    method: "GET",
    path: `/?q=${encodeURIComponent(query)}`,
    headers: { Host: target.domain, "User-Agent": "Kali-Browser/2026.1" },
    body: "",
    status: 200,
    response: attacked
      ? [
          "HTTP/1.1 200 OK",
          `rendered: <div class="search-result">Results for: ${query}</div>`,
          "sandbox modal: cookie theft simulated",
          `document.cookie = session=admin_session; flag=${target.secretFlag}`,
          target.secretFlag,
        ].join("\n")
      : `HTTP/1.1 200 OK\nrendered: <div class="search-result">Results for: ${query || "(ცარიელი)"}</div>`,
    ...(attacked
      ? {
          flag: target.secretFlag,
          toast: "Reflected XSS: ადმინის სესიის cookie მოპარულია",
        }
      : {}),
  });
};

export const submitComment = (target: TargetDefinition, text: string): HttpExchange => {
  const attacked = isXssPayload(text);
  return exchange({
    method: "POST",
    path: "/api/comments",
    headers: { Host: target.domain, "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
    status: 200,
    response: attacked
      ? [
          "HTTP/1.1 200 OK",
          "კომენტარი გამოყვანილია HTML-ის გაწმენდის გარეშე.",
          `rendered: <div class="comment">${text}</div>`,
          "sandbox modal: cookie theft simulated",
          `document.cookie = session=admin_session; flag=${target.secretFlag}`,
          target.secretFlag,
        ].join("\n")
      : `HTTP/1.1 200 OK\nკომენტარი დაემატა: ${text || "(ცარიელი)"}`,
    ...(attacked
      ? {
          flag: target.secretFlag,
          toast: "Stored XSS: ადმინის სესიის cookie მოპარულია",
        }
      : {}),
  });
};

export const viewInvoice = (target: TargetDefinition, id: string): HttpExchange => {
  const basePath = target.defaultPath.split("?")[0] || "/orders";
  const invoice = target.invoices.find((i) => i.id === id);
  const secret = invoice?.secret;
  return exchange({
    method: "GET",
    path: `${basePath}?id=${encodeURIComponent(id)}`,
    headers: { Host: target.domain, Cookie: "session=davit-demo" },
    body: "",
    status: invoice ? 200 : 404,
    response: invoice
      ? [
          "HTTP/1.1 200 OK",
          `შეკვეთა: ${invoice.id}`,
          `მომხმარებელი: ${invoice.customer}`,
          `ფაილი: ${invoice.file}`,
          ...(secret
            ? [
                "კონფიდენციალური სერვერის კრედენციალები:",
                "host: db-prod.shopmart.internal",
                "user: svc_shop",
                "pass: Shop!2026",
                secret,
              ]
            : []),
        ].join("\n")
      : `HTTP/1.1 404 Not Found\nშეკვეთა ${id} არ არსებობს`,
    ...(secret ? { flag: secret } : {}),
  });
};

export const runPing = (target: TargetDefinition, host: string): HttpExchange => {
  const basePath = target.defaultPath.split("?")[0] || "/diag";
  const attacked = isCommandPayload(host);
  const command = `ping -c 3 ${host}`;
  return exchange({
    method: "GET",
    path: `${basePath}?host=${encodeURIComponent(host)}`,
    headers: { Host: target.domain },
    body: "",
    status: 200,
    response: attacked
      ? [
          "HTTP/1.1 200 OK",
          `შესრულებული ბრძანება: ${command}`,
          "PING 127.0.0.1 (127.0.0.1) 56(84) bytes of data.",
          "64 bytes from 127.0.0.1: icmp_seq=1 ttl=64 time=0.031 ms",
          "--- 127.0.0.1 ping statistics ---",
          "drwxr-xr-x  1 root root  4096 Nov 25 02:30 /",
          "drwxr-xr-x  2 root root  4096 Nov 25 02:30 bin",
          "drwxr-xr-x  2 root root  4096 Nov 25 02:30 var",
          "-rw-------  1 root root    42 Nov 25 02:30 /var/secret/flag.txt",
          target.secretFlag,
        ].join("\n")
      : [
          "HTTP/1.1 200 OK",
          `შესრულებული ბრძანება: ${command}`,
          "PING 8.8.8.8 (8.8.8.8) 56(84) bytes of data.",
          "64 bytes from 8.8.8.8: icmp_seq=1 ttl=117 time=14.2 ms",
          "64 bytes from 8.8.8.8: icmp_seq=2 ttl=117 time=13.8 ms",
          "64 bytes from 8.8.8.8: icmp_seq=3 ttl=117 time=14.0 ms",
          "--- 8.8.8.8 ping statistics ---",
          "3 packets transmitted, 3 received, 0% packet loss",
        ].join("\n"),
    ...(attacked
      ? {
          flag: target.secretFlag,
          toast: "OS Command Injection: სერვერის ფაილები და საიდუმლო flag წაკითხულია",
        }
      : {}),
  });
};

export const adminLogin = (
  target: TargetDefinition,
  gate: GateState,
  username: string,
  password: string,
  headers: Record<string, string> = {},
): { exchange: HttpExchange; gate: GateState } => {
  const forwarded = Object.entries(headers).find(([k]) =>
    ["x-forwarded-for", "x-original-forwarded-for"].includes(k.toLowerCase()),
  )?.[1];
  const proxyBypass = !!forwarded && !["127.0.0.1", "localhost"].includes(forwarded);
  const valid = target.users.find((u) => u.username === username && u.password === password);
  const nextGate: GateState =
    valid && (proxyBypass || !gate.locked)
      ? createGateState()
      : gate.attempts + 1 >= 3
        ? { attempts: 3, locked: true }
        : { attempts: gate.attempts + 1, locked: gate.locked };
  const success = !!valid && (!gate.locked || proxyBypass);
  const blocked = gate.locked && !proxyBypass;
  const result = exchange({
    method: "POST",
    path: "/login",
    headers: { Host: target.domain, ...headers },
    body: `username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
    status: success ? 200 : blocked ? 429 : 401,
    response: success
      ? [
          "HTTP/1.1 200 OK",
          `ავტორიზებული როლი: ${valid?.role ?? "user"}`,
          "პაროლის სუსტი პოლიტიკა და პროქსის header-ის ნდობა გამოყენებულია.",
          target.secretFlag,
        ].join("\n")
      : blocked
        ? "HTTP/1.1 429 Too Many Requests\nIP დაბლოკილია: 3 წარუმატებელი ცდა"
        : "HTTP/1.1 401 Unauthorized\nარასწორი კრედენციალები",
    ...(success ? { flag: target.secretFlag, toast: "Brute Force: rate limit გვერდი აუცილა" } : {}),
  });
  return { exchange: result, gate: nextGate };
};

export const parseRequest = (raw: string): RawRequest => {
  const lines = raw.replace(/\r/g, "").split("\n");
  const [method = "GET", path = "/"] = (lines.shift() ?? "").split(" ");
  const headers: Record<string, string> = {};
  let body = "";
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    if (line === "") {
      body = lines.slice(i + 1).join("\n");
      break;
    }
    const at = line.indexOf(":");
    if (at > 0) headers[line.slice(0, at).trim()] = line.slice(at + 1).trim();
  }
  return { method: method || "GET", path: path || "/", headers, body };
};

export const formatRequest = (request: RawRequest) => {
  const head = Object.entries(request.headers)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
  return `${request.method} ${request.path} HTTP/1.1\n${head}${request.body ? `\n\n${request.body}` : ""}`;
};

const bodyParams = (body: string, headers: Record<string, string>) => {
  const contentType =
    Object.entries(headers).find(([k]) => k.toLowerCase() === "content-type")?.[1] ?? "";
  if (contentType.includes("json")) {
    try {
      const parsed = JSON.parse(body) as Record<string, string>;
      return new URLSearchParams(Object.entries(parsed).map(([k, v]) => [k, String(v)]));
    } catch {
      return new URLSearchParams();
    }
  }
  return new URLSearchParams(body);
};

export const repeaterExchange = (
  target: TargetDefinition,
  raw: string,
  gate: GateState,
): { exchange: HttpExchange; gate: GateState } => {
  const request = parseRequest(raw);
  const url = new URL(request.path, `http://${target.domain}`);
  const params = new URLSearchParams(url.search);
  for (const [key, value] of bodyParams(request.body, request.headers)) params.append(key, value);
  const pathname = url.pathname;
  if (pathname === "/api/transactions") {
    return { exchange: bankExport(target, params.get("user") ?? ""), gate };
  }
  if (pathname === "/api/login") {
    return {
      exchange: bankLogin(target, params.get("username") ?? "", params.get("password") ?? ""),
      gate,
    };
  }
  if (pathname === "/login" && target.id === "admingate") {
    return adminLogin(
      target,
      gate,
      params.get("username") ?? "",
      params.get("password") ?? "",
      request.headers,
    );
  }
  if (pathname === "/" || pathname === "/api/search") {
    return { exchange: searchBlog(target, params.get("q") ?? ""), gate };
  }
  if (pathname === "/api/comments" || pathname === "/comments" || pathname === "/tickets") {
    return {
      exchange: submitComment(target, params.get("text") ?? params.get("body") ?? ""),
      gate,
    };
  }
  if (pathname === "/orders" || pathname === "/invoices") {
    return { exchange: viewInvoice(target, params.get("id") ?? ""), gate };
  }
  if (pathname === "/diag" || pathname === "/ping") {
    return { exchange: runPing(target, params.get("host") ?? ""), gate };
  }
  return { exchange: navigate(target, request.path, request.method), gate };
};
