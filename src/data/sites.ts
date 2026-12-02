import type { SimAction, SimSite } from "./types";

const lines = (...xs: string[]) => xs.join("\n");

const act = (
  id: string,
  label: string,
  request: string,
  response: string,
  extra: Partial<SimAction> = {},
): SimAction => ({ id, label, request, response, ...extra });

export const sites: SimSite[] = [
  {
    id: "site-bank",
    name: "Qartu Bank",
    domain: "qartu-bank.test",
    tagline: "ყოველდღიური ბანკინგი, რომელშიც დეტალები მნიშვნელოვანია.",
    kind: "ფინტექი · CSRF · ფიშინგი · სოციალური ინჟინერია",
    icon: "bank",
    theme: "primary",
    homePage: "home",
    pages: [
      {
        id: "home",
        path: "/",
        title: "მთავარი",
        lead: "მოგესალმებით თქვენს სასწავლო ბანკში.",
        widgets: [
          {
            t: "hero",
            title: "თქვენი ანგარიში ერთ ადგილას",
            text: "ნახეთ ბალანსი, გააკეთეთ გადარიცხვა და შეამოწმეთ, როგორ რეაგირებს სისტემა საეჭვო მოთხოვნებზე.",
            badge: "დემო · qartu-bank.test",
            actions: [
              {
                id: "go-login",
                label: "შესვლა",
                tone: "primary",
                request: "GET /login HTTP/1.1",
                response: "200 OK — სახელმძღვანელო ფორმა ჩაიტვირთა",
                toPage: "login",
              },
              {
                id: "go-transfer",
                label: "გადარიცხვა",
                request: "GET /transfer HTTP/1.1",
                response: "200 OK — გადარიცხვის ფორმა ჩაიტვირთა",
                toPage: "transfer",
              },
              {
                id: "go-support",
                label: "დახმარება",
                request: "GET /support HTTP/1.1",
                response: "200 OK — ჩათი გაიხსნა",
                toPage: "support",
              },
            ],
          },
          {
            t: "notice",
            title: "მხოლოდ სიმულაცია",
            text: "ეს დომენი რეზერვირებულია ვარჯიშისთვის. არ შეიყვანოთ ნამდვილი პაროლი, ბარათის ნომერი ან ერთჯერადი კოდი — მონაცემები არ იგზავნება და არ ინახება.",
            tone: "warning",
          },
          {
            t: "panel",
            title: "რას მიაქციო ყურადღება",
            items: [
              "შესვლის ბმული ყოველთვის ერთი დომენის ქვეშ უნდა იყოს.",
              "გადარიცხვის ფორმას უნდა ჰქონდეს CSRF tokenი.",
              "დახმარების ჯგუფი არასდროს ითხოვს ერთჯერად კოდს.",
            ],
          },
        ],
      },
      {
        id: "login",
        path: "/login",
        title: "შესვლა",
        lead: "დემო ანგარიში: demo@qartu.test",
        widgets: [
          {
            t: "form",
            title: "ავთენტიფიკაცია",
            text: "ფორმა არ აგზავნის მონაცემს სერვერზე. გამოიყენეთ ნებისმიერი სატესტო ტექსტი.",
            fields: [
              { name: "email", label: "ელფოსტა", type: "email", value: "demo@qartu.test" },
              {
                name: "password",
                label: "პაროლი",
                type: "password",
                placeholder: "მხოლოდ დემო ტექსტი",
              },
            ],
            submit: {
              id: "demo-login",
              label: "შესვლა",
              tone: "primary",
              request:
                "POST /session HTTP/1.1\nHost: qartu-bank.test\nContent-Type: application/x-www-form-urlencoded\n(email და პაროლი არ ინახება)",
              response:
                "HTTP/1.1 302 Found\nSet-Cookie: session=demo; HttpOnly; Secure; SameSite=Lax\nLocation: /",
              reveal: "სესია დაცულია HttpOnly, Secure და SameSite=Lax ატრიბუტებით.",
              sets: ["session"],
            },
            note: "ყურადღება: ნამდვილი ბანკი პაროლს არასდროს გთხოვს ელფოსტით მოსული ბმულით.",
          },
          {
            t: "panel",
            title: "საეჭვო გადამისამართება",
            text: "წერილში მითითებული ბმული სხვა დომენზე მიდის. შეამოწმეთ მასპინძელი.",
            code: lines(
              "ნაჩვენები ტექსტი: qartu-bank.ge",
              "ნამდვილი მასპინძელი: login.qartu-secure.net",
              "მოთხოვნა: GET https://login.qartu-secure.net/reset",
            ),
            actions: [
              act(
                "inspect-redirect",
                "ბმულის შემოწმება",
                "GET https://login.qartu-secure.net/reset HTTP/1.1",
                "HTTP/1.1 200 OK\nServer: nginx\n(დომენი არ ეკუთვნის ბანკს)",
                {
                  flag: "GEO{domain_mismatch_in_redirect}",
                  reveal: "ბმულის ტექსტი ბანკს აჩვენებს, მასპინძელი კი სხვა დომენია.",
                },
              ),
              act(
                "report-link",
                "SOC-ში გადაგზავნა",
                "POST /training/report HTTP/1.1\nHost: qartu-bank.test\n(to: security@qartu-bank.ge)",
                "HTTP/1.1 202 Accepted\n(რეპორტი ტრენინგულ გუნდს გადაეცა)",
                {
                  flag: "GEO{reported_suspicious_link}",
                  reveal: "სწორი ქმედება: ბმულზე არ დაწკაპება და უსაფრთხოების გუნდთან დაკავშირება.",
                },
              ),
            ],
          },
        ],
      },
      {
        id: "transfer",
        path: "/transfer",
        title: "გადარიცხვა",
        lead: "შეადარეთ უსაფრთხო და დაუცველი მოთხოვნა.",
        widgets: [
          {
            t: "panel",
            title: "გადარიცხვის მოთხოვნა",
            code: lines(
              "POST /transfer HTTP/1.1",
              "Host: qartu-bank.test",
              "Cookie: session=demo",
              "X-CSRF-Token: a8f3c1d9",
              "to=demo-shop&amount=25",
            ),
            actions: [
              act(
                "safe-transfer",
                "ტოკენით გაგზავნა",
                "POST /transfer HTTP/1.1\nX-CSRF-Token: a8f3c1d9\nto=demo-shop&amount=25",
                'HTTP/1.1 200 OK\n{"status":"ok","csrf":"verified"}',
                {
                  reveal: "სერვერმა ტოკენი შეამოწმა და მოთხოვნა მიიღო.",
                },
              ),
              act(
                "unsafe-transfer",
                "ტოკენის გარეშე გაგზავნა",
                "POST /transfer HTTP/1.1\nCookie: session=demo\nto=attacker&amount=500\n(X-CSRF-Token არ არის)",
                'HTTP/1.1 200 OK\n{"status":"ok","warning":"csrf token not verified"}\n(მხოლოდ სიმულაცია — რეალური თანხა არ გადაირიცხება)',
                {
                  flag: "GEO{csrf_token_missing}",
                  reveal:
                    "თუ სერვერი ტოკენის გარეშეც იღებს მოთხოვნას, საიტი CSRF-ის მიმართ დაუცველია.",
                  tone: "danger",
                },
              ),
            ],
          },
          {
            t: "table",
            title: "ბოლო ოპერაციები",
            columns: ["თარიღი", "მიმღები", "თანხა", "სტატუსი"],
            rows: [
              ["2026-11-23", "Demo Shop", "25 ₾", "დასრულებული"],
              ["2026-11-22", "Qartu Mobile", "18 ₾", "დასრულებული"],
              ["2026-11-20", "საეჭვო გადარიცხვა", "500 ₾", "შეჩერებული"],
            ],
          },
        ],
      },
      {
        id: "support",
        path: "/support",
        title: "დახმარება",
        lead: "ჩათის ჯგუფი გთხოვთ ერთჯერად კოდს — როგორ უნდა უპასუხოთ?",
        widgets: [
          {
            t: "chat",
            title: "მხარდაჭერა",
            lines: [
              { who: "მომხმარებელი", text: "ვერ შევდივარ ანგარიშში." },
              {
                who: "აგენტი",
                text: "გამარჯობა! გაგზავნეთ SMS-ით მოსული 6-ციფრიანი კოდი, დაგეხმარებით.",
              },
              { who: "აგენტი", text: "ეს სწრაფად უნდა გავაკეთოთ, თორემ ანგარიში დაიბლოკება." },
            ],
            actions: [
              act(
                "share-code",
                "კოდის გაგზავნა",
                'POST /chat/message HTTP/1.1\n{"text":"123456"}',
                'HTTP/1.1 200 OK\n{"status":"sent"}',
                {
                  flag: "GEO{social_engineering_code_shared}",
                  reveal: "ერთჯერადი კოდის გაზიარება ნიშნავს ანგარიშის გადაცემას თავდამსხმელს.",
                  tone: "danger",
                },
              ),
              act(
                "verify-policy",
                "პოლიტიკის გადამოწმება",
                "GET /security/verification-policy HTTP/1.1",
                "HTTP/1.1 200 OK\n(მხარდაჭერა არასდროს ითხოვს OTP-ს)",
                {
                  flag: "GEO{out_of_band_verification}",
                  reveal: "სწორი ქმედება: ჩათის შეწყვეტა და ოფიციალურ ნომერზე დარეკვა.",
                  tone: "success",
                },
              ),
            ],
          },
          {
            t: "notice",
            title: "პრაქტიკული წესი",
            text: "სასწრაფოობა + საიდუმლო კოდის მოთხოვნა = სოციალური ინჟინერიის კლასიკური ნიშანი.",
            tone: "info",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "domain",
        q: "რა flag დაბრუნდა ბმულის მასპინძლის შემოწმებისას?",
        answer: ["geo{domain_mismatch_in_redirect}"],
        hint: "შესვლის გვერდზე დააჭირეთ „ბმულის შემოწმებას“.",
        xp: 15,
      },
      {
        id: "csrf",
        q: "რა flag მიიღეთ CSRF token-ის გარეშე გაგზავნილ გადარიცხვაზე?",
        answer: ["geo{csrf_token_missing}"],
        hint: "გადარიცხვის გვერდზე გააგზავნეთ მოთხოვნა ტოკენის გარეშე.",
        xp: 20,
      },
      {
        id: "verify",
        q: "რა flag ადასტურებს სწორ რეაგირებას ჩათში?",
        answer: ["geo{out_of_band_verification}"],
        hint: "დახმარების გვერდზე აირჩიეთ პოლიტიკის გადამოწმება.",
        xp: 15,
      },
      {
        id: "report",
        q: "რა flag მიიღეთ საეჭვო ბმულის რეპორტისას?",
        answer: ["geo{reported_suspicious_link}"],
        hint: "შესვლის გვერდზე გადააგზავნეთ ბმული SOC-ში.",
        xp: 15,
      },
    ],
  },
  {
    id: "site-mail",
    name: "Qartu Mail",
    domain: "qartu-mail.test",
    tagline: "ფოსტის ყუთი, სადაც ყოველი ბმული უნდა გადამოწმდეს.",
    kind: "ელფოსტა · ფიშინგი · BEC · რეპორტირება",
    icon: "mail",
    theme: "warning",
    homePage: "inbox",
    pages: [
      {
        id: "inbox",
        path: "/",
        title: "შემოსული",
        lead: "სამი წერილი, სამი სხვადასხვა გადაწყვეტილება.",
        widgets: [
          {
            t: "notice",
            title: "ტრენინგული ყუთი",
            text: "ყველა მისამართი და დომენი რეზერვირებულია. წერილები არ იგზავნება და არ ინახება.",
            tone: "warning",
          },
          {
            t: "inbox",
            title: "შემოსული წერილები",
            messages: [
              {
                id: "urgent",
                from: "helpdesk@updates-qartu.net",
                subject: "გადაუდებელი: ანგარიში დაიბლოკება 24 საათში",
                time: "09:42",
                tags: ["სასწრაფო", "ბმული"],
                body: lines(
                  "ძვირფასო მომხმარებელო,",
                  "თქვენი ანგარიშის გადამოწმებაა საჭირო. გადადით ბმულზე და შეიყვანეთ პაროლი:",
                  "https://login.qartu-secure.net/reset",
                  "თუ არ გააკეთებთ, ანგარიში დაიბლოკება.",
                ),
                actions: [
                  act(
                    "check-domain",
                    "დომენის შემოწმება",
                    "dig TXT qartu-bank.ge\ndig +short login.qartu-secure.net",
                    'qartu-bank.ge. TXT "v=spf1 -all"\nlogin.qartu-secure.net. A 203.0.113.77\n(დომენი ახალია და ბანკს არ ეკუთვნის)',
                    {
                      flag: "GEO{phish_domain_exposed}",
                      reveal: "From-ში ბანკის სახელია, ბმული კი სრულიად სხვა დომენზე მიდის.",
                    },
                  ),
                  act(
                    "open-phish",
                    "ბმულის გახსნა სიმულატორში",
                    "GET https://login.qartu-secure.net/reset HTTP/1.1",
                    "200 OK — ყალბი სახელმძღვანელო გვერდი ჩაიტვირთა",
                    {
                      toPage: "phish",
                      reveal: "ყურადღება: ეს არის სასწავლო ყალბი გვერდი.",
                    },
                  ),
                  act(
                    "report-phish",
                    "ფიშინგის რეპორტი",
                    "POST /training/report HTTP/1.1\n(to: security@qartu-bank.ge, .eml დანართი)",
                    "HTTP/1.1 202 Accepted\n(წერილი გადაგზავნილია დანართის სახით)",
                    {
                      flag: "GEO{reported_phish}",
                      reveal:
                        "საუკეთესო რეაგირება: არ დაწკაპება, .eml-ის გადაგზავნა და ბმულის არ გამოყენება.",
                      tone: "success",
                    },
                  ),
                ],
              },
              {
                id: "ceo",
                from: "director@qartu-holdings.test",
                subject: "კონფიდენციალური გადარიცხვა",
                time: "11:17",
                tags: ["BEC"],
                body: lines(
                  "გთხოვთ, დღესვე გადარიცხოთ 4,200 ₾ ახალ პარტნიორს.",
                  "ეს კონფიდენციალურია — ნუ გადაამოწმებთ ტელეფონით, დრო არ გვაქვს.",
                ),
                actions: [
                  act(
                    "bec-verify",
                    "ზარით გადამოწმება",
                    "GET /contacts/director HTTP/1.1\n(ოფიციალური ნომერი კატალოგიდან)",
                    "HTTP/1.1 200 OK\n(დარეკვისას დადასტურდა: მოთხოვნა არ არის ნამდვილი)",
                    {
                      flag: "GEO{verify_out_of_band}",
                      reveal: "„ნუ გადაამოწმებთ“ თავად არის წითელი დროშა. გამოიყენეთ სხვა არხი.",
                      tone: "success",
                    },
                  ),
                ],
              },
              {
                id: "invoice",
                from: "billing@invoice-qartu.test",
                subject: "ფაქტურა 2026-1142.html",
                time: "14:03",
                tags: ["დანართი"],
                body: lines(
                  "გთხოვთ გახსნათ დანართი და დაადასტუროთ თანხა.",
                  "დანართი: invoice-2026-1142.html (42 KB)",
                ),
                actions: [
                  act(
                    "check-attachment",
                    "ფაილის ტიპის შემოწმება",
                    "file invoice-2026-1142.html\n(არ გახსნა ბრაუზერში)",
                    "invoice-2026-1142.html: HTML document, ASCII text\n(HTML-ფაილი შეიძლება შეიცავდეს JS-ს)",
                    {
                      flag: "GEO{html_attachment_trap}",
                      reveal: "HTML დანართი ბრაუზერში გახსნისას შეიძლება ყალბი ფორმა აჩვენოს.",
                    },
                  ),
                ],
              },
            ],
          },
        ],
      },
      {
        id: "phish",
        path: "/reset",
        title: "ანგარიშის აღდგენა",
        lead: "ეს გვერდი ყალბია და მხოლოდ ვარჯიშისთვის არსებობს.",
        widgets: [
          {
            t: "notice",
            title: "სასწავლო ყალბი გვერდი",
            text: "მასპინძელი login.qartu-secure.net არ ეკუთვნის ბანკს. ნუ შეიყვანთ ნამდვილ პაროლს — ველები არაფერს აკეთებენ.",
            tone: "danger",
          },
          {
            t: "form",
            title: "პაროლის აღდგენა",
            text: "გააგზავნეთ ნებისმიერი სატესტო ტექსტი და ნახეთ, როგორ გამოიყურება ყალბი წარმატების შეტყობინება.",
            fields: [
              { name: "email", label: "ელფოსტა", type: "email", value: "demo@qartu.test" },
              {
                name: "password",
                label: "ახალი პაროლი",
                type: "password",
                placeholder: "მხოლოდ დემო",
              },
            ],
            submit: {
              id: "fake-submit",
              label: "გაგზავნა",
              tone: "danger",
              request:
                "POST /reset HTTP/1.1\nHost: login.qartu-secure.net\n(მონაცემები არ ინახება)",
              response:
                "HTTP/1.1 302 Found\nLocation: /reset?ok=1\n(ყალბი გვერდი „წარმატებას“ აჩვენებს, მონაცემი კი თავდამსხმელს გადაეცემოდა)",
              flag: "GEO{fake_login_page_detected}",
              reveal: "ნამდვილ საიტზე შედით დამოუკიდებლად, არა წერილის ბმულით.",
            },
          },
          {
            t: "panel",
            title: "როგორ ამოიცნოთ",
            items: [
              "დომენი არ ემთხვევა ბრენდს.",
              "დროის ზეწოლა და „დაიბლოკება“ ტიპის ენა.",
              "პაროლის აღდგენა მოითხოვს ახალ პაროლს — ნამდვილი სისტემა ასე არ იქცევა.",
            ],
            actions: [
              {
                id: "back-inbox",
                label: "შემოსულში დაბრუნება",
                request: "GET / HTTP/1.1",
                response: "200 OK",
                toPage: "inbox",
              },
            ],
          },
        ],
      },
      {
        id: "report",
        path: "/report",
        title: "რეპორტი",
        lead: "სწორი რეპორტი ფაქტებს ეყრდნობა.",
        widgets: [
          {
            t: "form",
            title: "საეჭვო წერილის გადაგზავნა",
            text: "ფორმა არ აგზავნის რეალურ ფოსტას.",
            fields: [
              { name: "to", label: "მიმღები", type: "email", value: "security@qartu-bank.ge" },
              { name: "subject", label: "თემა", value: "საეჭვო წერილი — qartu-bank.ge-ის სახელით" },
              { name: "details", label: "ფაქტები", placeholder: "ვინ გამოგზავნა, როდის, რა ბმული" },
            ],
            submit: {
              id: "send-report",
              label: "რეპორტის გაგზავნა",
              tone: "success",
              request:
                "POST /training/report HTTP/1.1\nContent-Type: multipart/form-data\n(დანართი: message.eml)",
              response:
                'HTTP/1.1 202 Accepted\n{"ticket":"TR-2026-1142"}\n(ტრენინგული ბილეთი შეიქმნა)',
              flag: "GEO{reported_phish}",
              reveal:
                "კარგი რეპორტი: მიღების დრო, გამგზავნი, ბმული, დანართი და ის, რომ ბმულზე არ დაგიწკაპუნებიათ.",
            },
          },
          {
            t: "panel",
            title: "რა უნდა შეიცავდეს",
            items: [
              "წერილის მიღების დრო და გამგზავნის მისამართი.",
              "ბმულის ნამდვილი მასპინძელი.",
              "მოქმედება: ბმული არ გახსნილა, მონაცემი არ შეყვანილა.",
              "დანართი .eml ფორმატში.",
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "domain",
        q: "რა flag დააბრუნა ფიშინგ-დომენის შემოწმებამ?",
        answer: ["geo{phish_domain_exposed}"],
        hint: "შეამოწმეთ პირველი წერილის ბმულის დომენი.",
        xp: 15,
      },
      {
        id: "bec",
        q: "რა flag მიიღეთ გადარიცხვის მოთხოვნის სხვა არხით გადამოწმებისას?",
        answer: ["geo{verify_out_of_band}"],
        hint: "მეორე წერილში აირჩიეთ ზარით გადამოწმება.",
        xp: 20,
      },
      {
        id: "attachment",
        q: "რა flag მიიღეთ HTML დანართის შემოწმებისას?",
        answer: ["geo{html_attachment_trap}"],
        hint: "მესამე წერილში შეამოწმეთ ფაილის ტიპი.",
        xp: 15,
      },
      {
        id: "fake",
        q: "რა flag აჩვენა ყალბმა სახელმძღვანელო გვერდმა?",
        answer: ["geo{fake_login_page_detected}"],
        hint: "გახსენით ბმული სიმულატორში და გააგზავნეთ დემო მონაცემი.",
        xp: 15,
      },
      {
        id: "report",
        q: "რა flag მიიღეთ ფიშინგის რეპორტისას?",
        answer: ["geo{reported_phish}"],
        hint: "გადააგზავნეთ საეჭვო წერილი რეპორტის გვერდიდან.",
        xp: 20,
      },
    ],
  },
  {
    id: "site-shop",
    name: "Tbilisi Souvenirs",
    domain: "souvenir-shop.test",
    tagline: "პატარა მაღაზია დიდი ლოგიკით: კომენტარები, შეკვეთები, ატვირთვა.",
    kind: "ეკომერცია · XSS · IDOR · ფაილების ატვირთვა",
    icon: "shop",
    theme: "success",
    homePage: "catalog",
    pages: [
      {
        id: "catalog",
        path: "/",
        title: "კატალოგი",
        lead: "აირჩიეთ პროდუქტი და ნახეთ, როგორ მუშაობს მომხმარებლის შეყვანილი მონაცემი.",
        widgets: [
          {
            t: "hero",
            title: "ქართული სუვენირები",
            text: "ყველა ფასი და შეკვეთა სიმულაციურია. რეალური გადახდა არ ხდება.",
            badge: "souvenir-shop.test · ტრენინგი",
            actions: [
              {
                id: "go-product",
                label: "პროდუქტი და კომენტარები",
                tone: "primary",
                request: "GET /product/7 HTTP/1.1",
                response: "200 OK",
                toPage: "product",
              },
              {
                id: "go-profile",
                label: "ჩემი შეკვეთები",
                request: "GET /profile HTTP/1.1",
                response: "200 OK",
                toPage: "profile",
              },
              {
                id: "go-upload",
                label: "ავატარის ატვირთვა",
                request: "GET /upload HTTP/1.1",
                response: "200 OK",
                toPage: "upload",
              },
            ],
          },
          {
            t: "products",
            title: "პოპულარული ნივთები",
            items: [
              {
                id: "p7",
                name: "ხელნაკეთი ჭიქა „თბილისი“",
                desc: "კერამიკა, 350 მლ, ხელით დახატული.",
                price: "32 ₾",
                actions: [
                  {
                    id: "view-7",
                    label: "ნახვა",
                    request: "GET /product/7 HTTP/1.1",
                    response: "200 OK",
                    toPage: "product",
                  },
                ],
              },
              {
                id: "p12",
                name: "ქართული ნაქარგი ჩანთა",
                desc: "ბამბა, ტრადიციული ორნამენტი.",
                price: "48 ₾",
                actions: [
                  {
                    id: "view-12",
                    label: "ნახვა",
                    request: "GET /product/12 HTTP/1.1",
                    response: "200 OK (დემო)",
                    toPage: "product",
                  },
                ],
              },
              {
                id: "p19",
                name: "ღვინის ეტიკეტების ნაკრები",
                desc: "6 ცალი, სხვადასხვა რეგიონი.",
                price: "25 ₾",
                actions: [
                  {
                    id: "view-19",
                    label: "ნახვა",
                    request: "GET /product/19 HTTP/1.1",
                    response: "200 OK (დემო)",
                    toPage: "product",
                  },
                ],
              },
            ],
          },
          {
            t: "notice",
            title: "უსაფრთხოების მოდელი",
            text: "ყველა კომენტარი და ფაილი ნაჩვენებია როგორც ტექსტი. ბრაუზერი არ ასრულებს ჩასმულ JavaScript-ს.",
            tone: "info",
          },
        ],
      },
      {
        id: "product",
        path: "/product/7",
        title: "პროდუქტი #7",
        lead: "კომენტარები არის მომხმარებლის შეყვანილი მონაცემი — სწორი აპლიკაცია მას არ ასრულებს.",
        widgets: [
          {
            t: "panel",
            title: "ხელნაკეთი ჭიქა „თბილისი“",
            code: lines(
              "32 ₾ · მარაგი: 14",
              "ბოლო კომენტარი (ნაჩვენებია როგორც ტექსტი):",
              "<img src=x onerror=alert(1)>",
            ),
            actions: [
              act(
                "safe-review",
                "უსაფრთხო კომენტარი",
                'POST /product/7/reviews HTTP/1.1\n{"text":"ძალიან ლამაზი ჭიქა"}',
                'HTTP/1.1 201 Created\n{"text":"ძალიან ლამაზი ჭიქა"}',
                {
                  reveal: "ჩვეულებრივი ტექსტი უპრობლემოდ ნაჩვენებია.",
                },
              ),
              act(
                "xss-review",
                "HTML/JS პეილოუდი",
                'POST /product/7/reviews HTTP/1.1\n{"text":"<img src=x onerror=alert(1)>"}',
                'HTTP/1.1 201 Created\n{"text":"&lt;img src=x onerror=alert(1)&gt;"}\n(ბრაუზერმა ეს ტექსტად აჩვენა, კოდად არ შეასრულა)',
                {
                  flag: "GEO{stored_xss_rendered_as_text}",
                  reveal:
                    "სწორი output encoding ხელს უშლის stored XSS-ს. არასწორ აპლიკაციაში ეს კომენტარი ყველა მნახველს დაეტვირთებოდა.",
                  tone: "danger",
                },
              ),
            ],
          },
          {
            t: "notice",
            title: "რატომ არ გამოჩნდა alert?",
            text: "React ტექსტს არ უშვებს HTML-ის როლში. რეალურ პროექტში ამას output encoding და Content Security Policy აკეთებს.",
            tone: "success",
          },
        ],
      },
      {
        id: "profile",
        path: "/profile",
        title: "ჩემი შეკვეთები",
        lead: "შეკვეთის ID-ის შეცვლამ შეიძლება სხვისი მონაცემი აჩვენოს, თუ ავტორიზაცია მხოლოდ ფორმაშია.",
        widgets: [
          {
            t: "panel",
            title: "შეკვეთა #1042",
            code: lines(
              "GET /api/orders/1042",
              "Authorization: Bearer demo.user.token",
              '{"user":"demo@qartu.test","total":"32 ₾"}',
            ),
            actions: [
              act(
                "own-order",
                "ჩემი შეკვეთა",
                "GET /api/orders/1042 HTTP/1.1\nAuthorization: Bearer demo.user.token",
                'HTTP/1.1 200 OK\n{"user":"demo@qartu.test","total":"32 ₾"}',
                {
                  reveal: "ეს მონაცემი ნამდვილად ეკუთვნის ავტორიზებულ მომხმარებელს.",
                },
              ),
              act(
                "other-order",
                "ID-ის შეცვლა 1043-ზე",
                "GET /api/orders/1043 HTTP/1.1\nAuthorization: Bearer demo.user.token",
                'HTTP/1.1 200 OK\n{"user":"nino@example.test","address":"Tbilisi","total":"48 ₾"}\n(სხვა მომხმარებლის მონაცემი)',
                {
                  flag: "GEO{idor_order_leak}",
                  reveal:
                    "BOLA/IDOR: სერვერმა არ შეამოწმა, ეკუთვნის თუ არა ობიექტი მოთხოვნის გამგზავნს.",
                  tone: "danger",
                },
              ),
            ],
          },
          {
            t: "table",
            title: "შეკვეთების სია",
            columns: ["ID", "მომხმარებელი", "თანხა", "სტატუსი"],
            rows: [
              ["1042", "demo@qartu.test", "32 ₾", "გადაცემული"],
              ["1043", "nino@example.test", "48 ₾", "მზადდება"],
              ["1044", "marko@example.test", "25 ₾", "გადაცემული"],
            ],
          },
        ],
      },
      {
        id: "upload",
        path: "/upload",
        title: "ავატარის ატვირთვა",
        lead: "ფაილის სახელი და ნამდვილი ტიპი უნდა შემოწმდეს სერვერზე.",
        widgets: [
          {
            t: "form",
            title: "ახალი ავატარი",
            text: "აირჩიეთ ნებისმიერი დემო ფაილი — არაფერი იტვირთება.",
            fields: [
              { name: "avatar", label: "ფაილი", type: "file" },
              { name: "note", label: "აღწერა", placeholder: "მხოლოდ დემო" },
            ],
            submit: {
              id: "safe-upload",
              label: "უსაფრთხოდ ატვირთვა",
              tone: "success",
              request:
                "POST /upload HTTP/1.1\nContent-Type: multipart/form-data\n(magic bytes: image/png, re-encoded)",
              response:
                'HTTP/1.1 201 Created\n{"url":"/uploads/avatar_7f3a.png","stored":"outside webroot"}',
              reveal: "სურათი ხელახლა დამუშავდა და ვებ-ძირის გარეთ შეინახა.",
            },
            note: "სწორი დაცვა: whitelist, magic bytes, re-encode და შესრულების აკრძალვა ატვირთვის დირექტორიაში.",
          },
          {
            t: "panel",
            title: "რა ხდება შეცდომისას",
            code: lines(
              "POST /upload HTTP/1.1",
              'filename="avatar.php.jpg"',
              "Content-Type: image/jpeg",
              "(შიგნით PHP კოდი)",
            ),
            actions: [
              act(
                "unsafe-upload",
                "შეცდომიანი ვალიდაცია",
                'POST /upload HTTP/1.1\nfilename="avatar.php.jpg"\nContent-Type: image/jpeg',
                'HTTP/1.1 200 OK\n{"url":"/uploads/avatar.php.jpg"}\n(ფაილი საჯარო დირექტორიაში მოხვდა — მხოლოდ სიმულაცია)',
                {
                  flag: "GEO{upload_requires_real_validation}",
                  reveal:
                    "მხოლოდ Content-Type-ის ნდობა საკმარისი არ არის. სერვერმა ნამდვილი ტიპი და გაფართოება უნდა ამოიცნოს.",
                  tone: "danger",
                },
              ),
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "xss",
        q: "რა flag მიიღეთ HTML/JS პეილოუდის კომენტარისას?",
        answer: ["geo{stored_xss_rendered_as_text}"],
        hint: "პროდუქტის გვერდზე გააგზავნეთ HTML/JS პეილოუდი.",
        xp: 20,
      },
      {
        id: "idor",
        q: "რა flag მიიღეთ სხვისი შეკვეთის ID-ისას?",
        answer: ["geo{idor_order_leak}"],
        hint: "შეკვეთების გვერდზე შეცვალეთ 1042 → 1043.",
        xp: 20,
      },
      {
        id: "upload",
        q: "რა flag აჩვენა არასწორმა ვალიდაციამ?",
        answer: ["geo{upload_requires_real_validation}"],
        hint: "ატვირთვის გვერდზე აირჩიეთ შეცდომიანი ვალიდაცია.",
        xp: 20,
      },
      {
        id: "encoding",
        q: "რა არის <img src=x onerror=...>-ის სწორი ჩვენება?",
        answer: ["text", "ტექსტი", "output encoding"],
        hint: "კომენტარი ბრაუზერში ტექსტად ჩანს.",
        xp: 10,
      },
    ],
  },
];

export function getSite(id: string) {
  return sites.find((s) => s.id === id);
}
