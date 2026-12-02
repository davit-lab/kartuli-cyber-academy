import type { TargetDefinition } from "./types";

export const bankCorp: TargetDefinition = {
  id: "bankcorp",
  name: "BankCorp Financial Portal",
  domain: "bankcorp.local",
  tagline: "უსაფრთხო საბანკო პორტალი — შესვლა, ანგარიშები და გადარიცხვები",
  kind: "SQL Injection · Authentication Bypass",
  defaultPath: "/login",
  pages: [
    {
      path: "/login",
      title: "უსაფრთხო შესვლა",
      lead: "შეიყვანე კრედენციალები საბანკო პორტალში შესვლისთვის.",
      body: [
        "დემო-მომხმარებლები: giorgi_k / 2400, nino_m / 850",
        "Query Debugger აჩვენებს სერვერის მიერ აგებულ SQL-ს.",
        "დავიწყებული პაროლი მხოლოდ სადემო რეჟიმში მუშაობს.",
      ],
      comment:
        "TODO (დეველოპერი): წასაშლელია სატესტო ადმინ პაროლი 'admin / admin2026'. ასევე წაშალი Query Debugger.",
    },
    {
      path: "/dashboard",
      title: "ადმინისტრატორის პანელი",
      lead: "მთლიანი ბალანსი, მომხმარებელთა ცხრილი და გადარიცხვების მართვა.",
      body: [
        "ადმინისტრატორი — ბალანსი: $1,450,200",
        "მომხმარებლები: giorgi_k ($2,400), nino_m ($850)",
        "გადარიცხვის კონტროლი და სააუდიტო ჩანაწერი აქ მდებარეობს.",
      ],
      comment: "აუდიტის ჩანაწერი დაცულია მხოლოდ SQL-ინექციის შემდეგ.",
    },
    {
      path: "/api/transactions",
      title: "ტრანზაქციების API",
      lead: "ნედლი მონაცემები სააუდიტო სისტემისთვის.",
      body: ["მოითხოვე ?user= პარამეტრი კონკრეტული ანგარიშისთვის."],
      comment: "არასწორი ფილტრი აბრუნებს მთლიან transactions ცხრილს, სეკრეტური ჩანაწერის ჩათვლით.",
    },
  ],
  users: [
    { username: "admin", password: "admin2026", role: "Administrator", balance: "$1,450,200" },
    { username: "giorgi_k", password: "giorgi2026", role: "Customer", balance: "$2,400" },
    { username: "nino_m", password: "nino2026", role: "Customer", balance: "$850" },
  ],
  invoices: [],
  passwords: [],
  secretFlag: "FLAG{sql_1nj3ct10n_m4st3r}",
  source: String.raw`Vulnerable Python (Flask-style):

@app.route('/api/login', methods=['POST'])
def login():
    user = request.json['username']
    password = request.json['password']
    sql = "SELECT * FROM users WHERE username = '" + user + "' AND password = '" + password + "'"
    rows = db.execute(sql)
    if rows:
        session['user'] = user
        return redirect('/dashboard')
    return "წვდომა უარყოფილია"

<input type="hidden" name="role" value="guest" />
<!-- TODO (დეველოპერი): წასაშლელია სატესტო ადმინ პაროლი 'admin / admin2026' -->
Debug comment: /api/transactions?user= passes user straight into SQL.
`,
  robots: "User-agent: *\nDisallow: /api/\nDisallow: /debug/sql-trace\n",
};

export const socialBlog: TargetDefinition = {
  id: "socialblog",
  name: "SocialPulse Blog & Support Desk",
  domain: "socialpulse.org",
  tagline: "ბლოგი, ძიება და დახმარების მაგიდა კომენტარებით",
  kind: "Reflected & Stored XSS · Session Theft",
  defaultPath: "/",
  pages: [
    {
      path: "/",
      title: "SocialPulse — მთავარი",
      lead: "უახლესი სტატიები, ძიება და კომენტარები.",
      body: [
        "სტატია: როგორ დავიცვათ ვებ-აპლიკაცია",
        "ძიების პარამეტრი ?q= აისახება გვერდზე გაწმენდის გარეშე.",
        "კომენტარები ინახება React-ის ლოკალურ მდგომარეობაში.",
      ],
      comment: "admin session cookie demo: session=admin_session; flag=FLAG{xss_c00k1e_st0l3n_pr0}",
    },
    {
      path: "/post/1",
      title: "სტატია: როგორ დავიცვათ ვებ-აპლიკაცია",
      lead: "გამოიყენე კომენტარების ველი ან ძიება და დააკვირდი შეყვანილი HTML-ის ასახვას.",
      body: ["მოდერატორი: admin", "სესიის ტოკენი ინახება document.cookie-ში."],
      comment: "admin session cookie: session=admin_session — არ გამოაქვეყნოთ პროდაქშენში",
    },
    {
      path: "/tickets",
      title: "დახმარების ბილეთი",
      lead: "გაუგზავნე მხარდაჭერას შეტყობინება და ნახე, როგორ ასახავს გვერდი შენს ტექსტს.",
      body: ["ბილეთის ტექსტი ასევე ექვემდებარება HTML-გადამუშავებას."],
    },
  ],
  users: [{ username: "admin", password: "demo", role: "moderator" }],
  invoices: [],
  passwords: [],
  secretFlag: "FLAG{xss_c00k1e_st0l3n_pr0}",
  source: String.raw`Vulnerable Node.js/Express rendering:

app.get('/', (req, res) => {
  const q = req.query.q || '';
  res.send('<div class="search-result">Results for: ' + q + '</div>');
});

app.post('/api/comments', (req, res) => {
  const html = '<div class="comment">' + req.body.text + '</div>';
  res.send(html);
});

document.cookie = 'session=admin_session; flag=FLAG{xss_c00k1e_st0l3n_pr0}; Path=/';
No escaping and no Content-Security-Policy are applied.
`,
  robots: "User-agent: *\nAllow: /\nDisallow: /admin/session\n",
};

export const shopMart: TargetDefinition = {
  id: "shopmart",
  name: "ShopMart Customer Dashboard",
  domain: "shopmart.internal",
  tagline: "შეკვეთების, პროფილისა და ინვოისების პანელი",
  kind: "IDOR · Broken Access Control",
  defaultPath: "/orders?id=1042",
  pages: [
    {
      path: "/orders?id=1042",
      title: "შეკვეთა 1042",
      lead: "დავით ბერიძის ბოლო შეკვეთის ქვითარი.",
      body: ["მომხმარებელი: დავით ბერიძე", "პროდუქტი: Cyber Security Pro Kit", "თანხა: 129.00 ₾"],
      comment: "order IDs are sequential: 1001..1042. The CEO order is 1001.",
    },
    {
      path: "/orders?id=1001",
      title: "შეკვეთა 1001 — CEO",
      lead: "კონფიდენციალური კორპორატიული შეკვეთა სერვერის კრედენციალებით.",
      body: [
        "მომხმარებელი: CEO",
        "ფაილი: ceo_confidential.pdf",
        "სერვერი: db-prod.shopmart.internal",
      ],
      comment: "კონფიდენციალურ ჩანაწერში არის საბოლოო flag.",
    },
    {
      path: "/profile",
      title: "პროფილი",
      lead: "მომხმარებლის სახელი, ელფოსტა და შეკვეთების ისტორია.",
      body: ["დავით ბერიძე", "davit.beridze@shopmart.internal"],
    },
  ],
  users: [{ username: "davit.b", password: "shop2026", role: "customer" }],
  invoices: [
    { id: "1042", customer: "დავით ბერიძე", file: "receipt_1042.pdf" },
    {
      id: "1001",
      customer: "CEO",
      file: "ceo_confidential.pdf",
      secret: "FLAG{1d0r_br0k3n_0bj3ct_4cc3ss}",
    },
    { id: "1002", customer: "გიორგი", file: "order_1002.pdf" },
    { id: "1003", customer: "ანა", file: "order_1003.pdf" },
  ],
  passwords: [],
  secretFlag: "FLAG{1d0r_br0k3n_0bj3ct_4cc3ss}",
  source: String.raw`Vulnerable Node.js route:

app.get('/orders', (req, res) => {
  const id = req.query.id;
  const order = db.orders.find(o => o.id === id);
  res.render('order', { order });
});

<!-- CEO order: id=1001 -->
No check compares order.owner with req.session.user.
`,
  robots: "User-agent: *\nDisallow: /orders?id=1001\n",
};

export const netMonitor: TargetDefinition = {
  id: "netmon",
  name: "NetDiagnostic Utility",
  domain: "10.10.10.25",
  tagline: "სერვერის ჯანმრთელობის და ქსელის დიაგნოსტიკის პანელი",
  kind: "OS Command Injection · Remote Code Execution",
  defaultPath: "/diag",
  pages: [
    {
      path: "/diag",
      title: "ქსელის დიაგნოსტიკა",
      lead: "შეიყვანეთ სერვერის IP მისამართი პინგისთვის.",
      body: ["მაგალითი: 8.8.8.8", "სერვერი ასრულებს ping -c 3 ბრძანებას."],
      comment: "გაფრთხილება: input პირდაპირ გადაეცემა shell-ს; /var/secret/ არ არის დაცული.",
    },
    {
      path: "/status",
      title: "სერვისის სტატუსი",
      lead: "მონიტორინგის აგენტის მდგომარეობა.",
      body: ["agent: online", "last check: 2026-11-25 02:30 UTC"],
    },
  ],
  users: [],
  invoices: [],
  passwords: [],
  secretFlag: "FLAG{rce_c0mm4nd_1nj3ct10n}",
  source: String.raw`Vulnerable PHP endpoint:

<?php
$ip = $_GET['host'];
$output = shell_exec('ping -c 3 ' . $ip);
echo "<pre>$output</pre>";
?>

<!-- /var/secret/flag.txt is readable by the web user -->
Input is concatenated directly into the shell command.
`,
  robots: "User-agent: *\nDisallow: /var/secret/\n",
};

export const adminGate: TargetDefinition = {
  id: "admingate",
  name: "Admin Gate",
  domain: "gate.admincorp.local",
  tagline: "მაღალი უსაფრთხოების ადმინისტრატორული პანელი",
  kind: "Brute Force · Rate Limit Bypass",
  defaultPath: "/login",
  pages: [
    {
      path: "/login",
      title: "ადმინის შესვლა",
      lead: "სამი წარუმატებელი ცდის შემდეგ IP ბლოკდება.",
      body: [
        "პაროლების დიქციონერი ხელმისაწვდომია ლაბორატორიაში.",
        "Rate limit ითვლის X-Forwarded-For header-ს.",
      ],
      comment: "rate limit: 3 attempts per X-Forwarded-For; trusted proxy header accepted",
    },
    {
      path: "/dashboard",
      title: "ადმინის პანელი",
      lead: "წვდომა მიიღება მხოლოდ წარმატებული ავთენტიფიკაციის შემდეგ.",
      body: ["სისტემა: admincorp-core", "სეკრეტური ანგარიში: flag"],
    },
    {
      path: "/docs",
      title: "ტექნიკური დოკუმენტაცია",
      lead: "პროქსის კონფიგურაციის შენიშვნები.",
      body: ["პროქსი ენდობა X-Forwarded-For-ს შიდა ქსელიდან."],
    },
  ],
  users: [
    { username: "admin", password: "Summer2026!", role: "admin" },
    { username: "root", password: "toor", role: "root" },
    { username: "svc_backup", password: "Backup#123", role: "service" },
  ],
  invoices: [],
  passwords: ["admin:admin", "root:toor", "svc_backup:Backup#123", "admin:Summer2026!"],
  secretFlag: "FLAG{brut3_f0rc3_r4t3_l1m1t_byp4ss}",
  source: String.raw`Vulnerable rate limiting pseudocode:

attempts = cache.get('attempts:' + request.headers['X-Forwarded-For'])
if attempts >= 3:
    return block
if check_password(user, pass):
    return grant
cache.incr('attempts:' + request.headers['X-Forwarded-For'])

Trusted proxy header can be supplied by the client in this lab.
`,
  robots: "User-agent: *\nDisallow: /dashboard\nAllow: /docs\n",
};

export const targets: TargetDefinition[] = [bankCorp, socialBlog, shopMart, netMonitor, adminGate];

export const getTarget = (id: string) => targets.find((t) => t.id === id);
