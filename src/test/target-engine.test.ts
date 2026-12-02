import { describe, expect, it } from "vitest";
import { getTarget } from "@/data/targets";
import {
  adminLogin,
  bankExport,
  bankLogin,
  createGateState,
  formatRequest,
  parseRequest,
  repeaterExchange,
  runPing,
  searchBlog,
  submitComment,
  viewInvoice,
} from "@/lib/targetEngine";

const bank = getTarget("bankcorp")!;
const blog = getTarget("socialblog")!;
const shop = getTarget("shopmart")!;
const net = getTarget("netmon")!;
const gateTarget = getTarget("admingate")!;

describe("Target exploit engine", () => {
  it("bypasses SQL authentication and returns the bank flag", () => {
    const result = bankLogin(bank, "nino_m", "' OR '1'='1");
    expect(result.status).toBe(200);
    expect(result.path).toBe("/api/login");
    expect(result.flag).toBe("FLAG{sql_1nj3ct10n_m4st3r}");
    expect(result.sql).toContain("OR '1'='1");
    expect(result.response).toContain("$1,450,200");
    expect(bankLogin(bank, "nino_m", "wrong").status).toBe(401);
    expect(bankLogin(bank, "admin", "admin2026").flag).toBeUndefined();
  });

  it("keeps the legacy transactions export protected", () => {
    expect(bankExport(bank, "' OR 1=1 --").flag).toBe(bank.secretFlag);
    expect(bankExport(bank, "nino_m").flag).toBeUndefined();
  });

  it("steals the admin session through reflected and stored XSS", () => {
    const reflected = searchBlog(blog, "<script>alert(document.cookie)</script>");
    expect(reflected.path).toBe("/?q=%3Cscript%3Ealert(document.cookie)%3C%2Fscript%3E");
    expect(reflected.flag).toBe("FLAG{xss_c00k1e_st0l3n_pr0}");
    expect(reflected.response).toContain("session=admin_session");

    const stored = submitComment(blog, "<img src=x onerror='alert(1)'>");
    expect(stored.path).toBe("/api/comments");
    expect(stored.flag).toBe(blog.secretFlag);
    expect(submitComment(blog, "ჩვეულებრივი კომენტარი").flag).toBeUndefined();
  });

  it("exposes the CEO order through IDOR", () => {
    const result = viewInvoice(shop, "1001");
    expect(result.path).toBe("/orders?id=1001");
    expect(result.flag).toBe("FLAG{1d0r_br0k3n_0bj3ct_4cc3ss}");
    expect(result.response).toContain("CEO");
    expect(viewInvoice(shop, "1042").flag).toBeUndefined();
  });

  it("reads server files through command injection", () => {
    const result = runPing(net, "127.0.0.1 && cat /var/secret/flag.txt");
    expect(result.path).toBe("/diag?host=127.0.0.1%20%26%26%20cat%20%2Fvar%2Fsecret%2Fflag.txt");
    expect(result.flag).toBe("FLAG{rce_c0mm4nd_1nj3ct10n}");
    expect(result.response).toContain("/var/secret/flag.txt");
    expect(runPing(net, "8.8.8.8").flag).toBeUndefined();
    expect(runPing(net, "; ls -la /").flag).toBe(net.secretFlag);
  });

  it("locks after three attempts and accepts proxy header bypass", () => {
    let gate = createGateState();
    for (let i = 0; i < 3; i += 1) {
      const result = adminLogin(gateTarget, gate, "admin", "wrong");
      gate = result.gate;
    }
    expect(gate.locked).toBe(true);

    const blocked = adminLogin(gateTarget, gate, "admin", "Summer2026!");
    expect(blocked.exchange.status).toBe(429);
    expect(blocked.exchange.flag).toBeUndefined();

    const bypass = adminLogin(gateTarget, gate, "admin", "Summer2026!", {
      "X-Forwarded-For": "198.51.100.77",
    });
    expect(bypass.exchange.status).toBe(200);
    expect(bypass.exchange.flag).toBe("FLAG{brut3_f0rc3_r4t3_l1m1t_byp4ss}");
    expect(bypass.gate.locked).toBe(false);
  });

  it("routes repeater raw requests to the right exploit handler", () => {
    const raw = [
      "POST /login HTTP/1.1",
      `Host: ${gateTarget.domain}`,
      "Content-Type: application/x-www-form-urlencoded",
      "X-Forwarded-For: 198.51.100.77",
      "",
      "username=admin&password=Summer2026!",
    ].join("\n");
    const result = repeaterExchange(gateTarget, raw, createGateState());
    expect(result.exchange.status).toBe(200);
    expect(result.exchange.flag).toBe(gateTarget.secretFlag);

    const parsed = parseRequest(raw);
    expect(parsed.method).toBe("POST");
    expect(parsed.headers["X-Forwarded-For"]).toBe("198.51.100.77");
    expect(formatRequest(parsed)).toContain("POST /login HTTP/1.1");
  });
});
