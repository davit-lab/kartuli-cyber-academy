import type { Lab } from "./types";

export const labBankCorpSqli: Lab = {
  id: "bankcorp-sqli",
  title: "BankCorp — SQL Injection",
  difficulty: "საშუალო",
  kind: "Web · SQL Injection · Authentication Bypass",
  ip: "http://bankcorp.local",
  story:
    "ბანკის პორტალში შესვლის ფორმა საეჭვოდ იქცევა. შეამოწმე როგორ აგებს SQL-გამოძახილებს და აღმოაჩინე სააუდიტო ცხრილში დამალული flag.",
  startCtx: "browser",
  prompts: { browser: "attacker@workbench:~$" },
  intro: "გახსენი bankcorp.local, დაათვალიერე Page Source და შეამოწმე საწყისი მომხმარებლები.",
  helpText:
    "ნაბიჯები: Page Source → admin/admin2026 → ' OR '1'='1 → /api/login-ის Query Debugger → flag.",
  tasks: [
    {
      id: "theory",
      q: "რა არის მონაცემთა ბაზის ინექცია (SQL Injection)?",
      answer: ["sql injection", "sqli", "მონაცემთა ბაზის ინექცია"],
      hint: "შეყვანილი მონაცემი SQL-ბრძანების ნაწილი ხდება.",
      xp: 10,
    },
    {
      id: "recon",
      q: "რომელი საწყისი მომხმარებელი/პაროლი ამხელს გვერდის წყარო?",
      answer: ["admin/admin2026", "admin2026", "admin : admin2026", "html comment"],
      hint: "გახსენი Page Source / Server Source და მოძებნე HTML-კომენტარი.",
      xp: 15,
    },
    {
      id: "exploit",
      q: "რომელი payload გადაცილდება ავტორიზაციას?",
      answer: ["' OR '1'='1", "admin' --", "or 1=1", "' OR 1=1 --"],
      hint: "მომხმარებლის ან პაროლის ველში სცადე ' OR '1'='1 ან admin' --.",
      xp: 25,
    },
    {
      id: "flag",
      q: "ადმინისტრატორის პანელში ნაპოვნი flag?",
      answer: ["FLAG{sql_1nj3ct10n_m4st3r}"],
      hint: "გადახედე /api/login-ის Query Debugger-ს SQL payload-ის შემდეგ.",
      xp: 30,
    },
    {
      id: "defense",
      q: "როგორ უნდა გამოსწორდეს ეს კოდი?",
      answer: ["prepared statements", "parameterized queries", "პარამეტრიზებული გამოძახილი"],
      hint: "მომხმარებლის შეყვანა არ უნდა შეერთდეს SQL-სტრიქონს.",
      xp: 15,
    },
  ],
  rules: [],
};

export const labSocialBlogXss: Lab = {
  id: "socialblog-xss",
  title: "SocialPulse — XSS",
  difficulty: "საშუალო",
  kind: "Web · Cross-Site Scripting · Session Theft",
  ip: "http://socialpulse.org",
  story:
    "SocialPulse-ის ძიება და კომენტარები არასწორად გამოიყვანება HTML-ში. აღმოაჩინე ადმინისტრატორის სესიის cookie და დაამტკიცე, რომ მისი მოპარვა შესაძლებელია.",
  startCtx: "browser",
  prompts: { browser: "attacker@workbench:~$" },
  intro: "გახსენი socialpulse.org, მოძებნე რამე ან გაგზავნე კომენტარი და დააკვირდი პასუხს.",
  helpText: "ნაბიჯები: ?q=payload → Source/Response → comment payload → cookie modal → flag.",
  tasks: [
    {
      id: "theory",
      q: "რა არის საიტთაშორისი სკრიპტინგი (Cross-Site Scripting, XSS)?",
      answer: ["xss", "cross-site scripting", "საიტთაშორისი სკრიპტინგი"],
      hint: "მომხმარებლის შეყვანა გვერდზე როგორც კოდი გამოიყვანება.",
      xp: 10,
    },
    {
      id: "recon",
      q: "რომელი cookie ეკუთვნის ადმინისტრატორს?",
      answer: ["admin_session", "session=admin_session", "admin session cookie"],
      hint: "გახსენი Page Source ან XSS-ის შემდეგ მოპარული cookie-ის ფანჯარა.",
      xp: 15,
    },
    {
      id: "exploit",
      q: "რომელი payload იპარებს document.cookie-ს?",
      answer: [
        "<script>alert(document.cookie)</script>",
        "<img src=x onerror=alert(document.cookie)>",
        "<img src=x onerror='alert(1)'>",
      ],
      hint: "ძიებაში ან კომენტარში ჩაწერე script ტეგი ან onerror ატრიბუტი.",
      xp: 25,
    },
    {
      id: "flag",
      q: "მოპარული სესიის შემდეგ მიღებული flag?",
      answer: ["FLAG{xss_c00k1e_st0l3n_pr0}"],
      hint: "XSS payload-ის გაგზავნის შემდეგ დააკვირდი cookie modal-ს ან HTTP-პასუხს.",
      xp: 30,
    },
    {
      id: "defense",
      q: "როგორ უნდა გამოსწორდეს ეს კოდი?",
      answer: ["html escape", "htmlencoding", "sanitization", "csp", "გამოსახულების გაწმენდა"],
      hint: "HTML-გამოსახულება და Content-Security-Policy.",
      xp: 15,
    },
  ],
  rules: [],
};

export const labShopMartIdor: Lab = {
  id: "shopmart-idor",
  title: "ShopMart — IDOR",
  difficulty: "მარტივი",
  kind: "Web · IDOR · Broken Access Control",
  ip: "http://shopmart.internal",
  story:
    "ShopMart-ის პორტალი შეკვეთებს id პარამეტრით იღებს. შეამოწმე, შეუძლია თუ არა სხვა მომხმარებლის, მათ შორის CEO-ს, შეკვეთის ნახვა.",
  startCtx: "browser",
  prompts: { browser: "attacker@workbench:~$" },
  intro: "დაიწყე /orders?id=1042-ით, შემდეგ შეცვალე id.",
  helpText: "ნაბიჯები: Page Source → id-ების თანმიმდევრობა → /orders?id=1001 → flag.",
  tasks: [
    {
      id: "theory",
      q: "რა არის IDOR (Insecure Direct Object Reference)?",
      answer: ["idor", "broken access control", "დარღვეული წვდომის კონტროლი"],
      hint: "ობიექტის ID პირდაპირ მიიღება მომხმარებლისგან.",
      xp: 10,
    },
    {
      id: "recon",
      q: "რა მინიშნება გვხვდება გვერდის წყაროში?",
      answer: ["1001..1042", "order ids are sequential", "sequential", "შეკვეთის id"],
      hint: "გახსენი Page Source / Server Source.",
      xp: 15,
    },
    {
      id: "exploit",
      q: "რომელი id გახსნის CEO-ს კონფიდენციალურ შეკვეთას?",
      answer: ["1001", "/orders?id=1001", "?id=1001"],
      hint: "თანმიმდევრობის პირველი ნომერი.",
      xp: 20,
    },
    {
      id: "flag",
      q: "CEO-ს შეკვეთაში ნაპოვნი flag?",
      answer: ["FLAG{1d0r_br0k3n_0bj3ct_4cc3ss}"],
      hint: "გახსენი /orders?id=1001.",
      xp: 30,
    },
    {
      id: "defense",
      q: "როგორ უნდა გამოსწორდეს ეს კოდი?",
      answer: [
        "object level authorization",
        "rbac",
        "authorization check",
        "ავტორიზაციის შემოწმება",
      ],
      hint: "ყოველი ობიექტისთვის უნდა შემოწმდეს მფლობელობა.",
      xp: 15,
    },
  ],
  rules: [],
};

export const labNetMonRce: Lab = {
  id: "netmon-rce",
  title: "Network Monitor — Command Injection",
  difficulty: "რთული",
  kind: "Web · Command Injection · RCE",
  ip: "http://10.10.10.25",
  story:
    "NetDiagnostic-ის დიაგნოსტიკური ფორმა მომხმარებლის შეყვანას პირდაპირ shell-ს გადასცემს. დაამტკიცე, რომ შესაძლებელია სერვერის ფაილების წაკითხვა.",
  startCtx: "browser",
  prompts: { browser: "attacker@workbench:~$" },
  intro: "გახსენი /diag, შეამოწმე /robots.txt და შეიყვანე ბრძანების გამყოფი.",
  helpText:
    "ნაბიჯები: /diag?host=8.8.8.8 → /robots.txt → shell payload → /var/secret/flag.txt → flag.",
  tasks: [
    {
      id: "theory",
      q: "რა არის ბრძანების ინექცია (Command Injection)?",
      answer: ["command injection", "ბრძანების ინექცია", "rce"],
      hint: "შეყვანა სისტემური ბრძანების ნაწილი ხდება.",
      xp: 10,
    },
    {
      id: "recon",
      q: "სად მიუთითებს წყარო სახიფათო shell-გამოძახილაზე?",
      answer: ["shell_exec", "ping -c 3", "shell", "/var/secret/flag.txt", "robots.txt"],
      hint: "გახსენი Page Source / Server Source ან /robots.txt.",
      xp: 15,
    },
    {
      id: "exploit",
      q: "რომელი payload აჩვენებს root-დირექტორიას?",
      answer: ["; ls -la /", "ls -la /", "127.0.0.1; ls -la /"],
      hint: "გამოიყენე ; ან && და შემდეგ სისტემური ბრძანება.",
      xp: 30,
    },
    {
      id: "flag",
      q: "სერვერის საიდუმლო ფაილში ნაპოვნი flag?",
      answer: ["FLAG{rce_c0mm4nd_1nj3ct10n}"],
      hint: "გამოიყენე 127.0.0.1 && cat /var/secret/flag.txt.",
      xp: 35,
    },
    {
      id: "defense",
      q: "როგორ უნდა გამოსწორდეს ეს კოდი?",
      answer: ["input validation", "allowlist", "escapeshellarg", "შეყვანის ვალიდაცია"],
      hint: "გამოიყენე allowlist და shell-ის გამოძახების გარეშე მეთოდი.",
      xp: 20,
    },
  ],
  rules: [],
};

export const labAdminGateBrute: Lab = {
  id: "admin-gate",
  title: "Admin Gate — Brute Force",
  difficulty: "რთული",
  kind: "Web · Brute Force · Rate Limit Bypass",
  ip: "http://gate.admincorp.local",
  story:
    "ადმინის პანელი სამი ცდის შემდეგ ბლოკავს IP-ს. გამოიყენე დიქციონერი და პროქსის header-ის მინიშნება, რომ rate limit გვერდი აუცილო.",
  startCtx: "browser",
  prompts: { browser: "attacker@workbench:~$" },
  intro: "გახსენი /docs, შეამოწმე X-Forwarded-For და გამოიყენე Repeater.",
  helpText: "ნაბიჯები: /docs → 3 ცდა → Repeater-ში X-Forwarded-For → ვალიდური პაროლი.",
  tasks: [
    {
      id: "theory",
      q: "რა არის ძალით გატეხვა (Brute Force)?",
      answer: ["brute force", "ძალით გატეხვა", "credential stuffing"],
      hint: "პაროლების სისტემატური ცდა.",
      xp: 10,
    },
    {
      id: "recon",
      q: "რომელ header-ს ენდობა rate limiter?",
      answer: ["x-forwarded-for", "rate limit", "დიქციონერი"],
      hint: "გახსენი /docs ან Source Inspector.",
      xp: 15,
    },
    {
      id: "exploit",
      q: "რომელი ვალიდური პაროლი უნდა გამოიყენო?",
      answer: ["summer2026!", "admin:summer2026!", "x-forwarded-for: 198.51.100.77"],
      hint: "დიქციონერში არის admin:Summer2026!.",
      xp: 30,
    },
    {
      id: "flag",
      q: "წარმატებული შესვლის შემდეგ მიღებული flag?",
      answer: ["FLAG{brut3_f0rc3_r4t3_l1m1t_byp4ss}"],
      hint: "Repeater-ში დაამატე X-Forwarded-For და გააგზავნე.",
      xp: 35,
    },
    {
      id: "defense",
      q: "როგორ უნდა გამოსწორდეს ეს კოდი?",
      answer: ["mfa", "rate limiting", "account lockout", "მრავალფაქტორიანი ავთენტიფიკაცია"],
      hint: "მრავალფაქტორიანი ავთენტიფიკაცია და საიმედო IP-წყარო.",
      xp: 20,
    },
  ],
  rules: [],
};

export const labsE = [
  labBankCorpSqli,
  labSocialBlogXss,
  labShopMartIdor,
  labNetMonRce,
  labAdminGateBrute,
];

export const getRoomLab = (id: string) => labsE.find((l) => l.id === id);
