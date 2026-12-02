import type { Campaign } from "./types";

export const campaign: Campaign = {
  name: "ოპერაცია: მტკვრის კვალი",
  subtitle: "ანონიმური ახალბედიდან Apex Cyber Operative-მდე",
  briefing:
    "კავკასიის რეგიონში უცნობმა ჯგუფმა აამოქმედა კიბერ-კამპანია. შენ ახალი ანონიმური ახალბედა ხარ: ჯერ სკრიპტებს უშვებ, შემდეგ კი საკუთარი მეთოდებით აღმოაჩენ, ამოწმებ და აღდგენ სისტემებს. ყოველი ლაბი ერთი მისიაა, ყოველი დროშა — დაზვერვის ანგარიშის ნაწილი.",
  ranks: [
    {
      xp: 0,
      name: "Script Kiddie",
      codename: "ANON-01",
      brief: "ჯერ მზა ბრძანებებს იყენებ. მთავარი ამოცანა — გაიგო, რას უშვებ.",
    },
    {
      xp: 150,
      name: "Recon Rookie",
      codename: "SCOUT-02",
      brief: "უკვე იცი, როგორ შეაგროვო ინფორმაცია და არ დატოვო ხმაური.",
    },
    {
      xp: 350,
      name: "Shell Apprentice",
      codename: "SHELL-03",
      brief: "პირველი უსაფრთხო წვდომა მიღებულია. შემდეგი ნაბიჯი — კონტექსტის გაგება.",
    },
    {
      xp: 650,
      name: "Privilege Hunter",
      codename: "HUNTER-04",
      brief: "ეძებ კონფიგურაციის შეცდომებს და უფლებების ზრდის გზებს.",
    },
    {
      xp: 1000,
      name: "Lateral Operator",
      codename: "PIVOT-05",
      brief: "ქსელში გადაადგილება იწყება აღმოჩენილი კავშირებით, არა შემთხვევითობით.",
    },
    {
      xp: 1500,
      name: "Cloud Breacher",
      codename: "ORBIT-06",
      brief: "ღრუბელში IAM, metadata და გაჟონილი ობიექტები ახალი სამუშაო არეალია.",
    },
    {
      xp: 2200,
      name: "Binary Cracker",
      codename: "STACK-07",
      brief: "კოდს კითხულობ როგორც რუკას: რეგისტრები, სტეკი და ნაკადი.",
    },
    {
      xp: 3100,
      name: "Blue Sentinel",
      codename: "SENTINEL-08",
      brief: "თავდასხმას აკვირდები ლოგიდან და პაკეტიდან — არა მხოლოდ ეკრანიდან.",
    },
    {
      xp: 4200,
      name: "Campaign Lead",
      codename: "LEAD-09",
      brief: "მისიებს აერთებ, ანგარიშს წერ და გუნდს მიმართულებას აძლევ.",
    },
    {
      xp: 5600,
      name: "Apex Cyber Operative",
      codename: "APEX-10",
      brief: "სრული ოპერატორი: აღმოაჩენს, იყენებს, აღადგენს და ასწავლის.",
    },
  ],
  missions: [
    {
      labId: "lame-nest",
      chapter: "01",
      title: "დავიწყებული ბუდე",
      briefing:
        "პირველი სიგნალი მოვიდა მიტოვებული ვებ-სერვერიდან. დაამყარე წვდომა და იპოვე პირველი დროშა.",
      target: "Lame Nest · 10.10.10.1",
    },
    {
      labId: "borjomi-shop",
      chapter: "02",
      title: "ბორჯომის მაღაზია",
      briefing:
        "მცირე ონლაინ-მაღაზიის კატალოგი უცნობმა შეცვალა. გადაამოწმე ვებ-პროცესები და აღმოაჩინე კვალი.",
      target: "Borjomi Shop · 10.10.10.2",
    },
    {
      labId: "shifrebi",
      chapter: "03",
      title: "დაშიფრული შეტყობინება",
      briefing:
        "ჯგუფმა დატოვა კოდირებული შეტყობინება. გაშიფრე მხოლოდ ის, რაც ლაბშია და აღმოაჩინე შემდეგი მისამართი.",
      target: "Ciphers · 10.10.10.3",
    },
    {
      labId: "mtkvari",
      chapter: "04",
      title: "მტკვრის გადასახვევი",
      briefing: "ქსელური მარშრუტი შეცვლილია. გამოიკვლიე სერვისები და აღადგინე კავშირის რუკა.",
      target: "Mtkvari · 10.10.10.4",
    },
    {
      labId: "logs",
      chapter: "05",
      title: "ლოგების კვალი",
      briefing:
        "სერვერზე უცნობი შესვლა დაფიქსირდა. წაიკითხე ლოგები და აღადგინე მოვლენების თანმიმდევრობა.",
      target: "Logs · 10.10.10.5",
    },
    {
      labId: "phish-hook",
      chapter: "06",
      title: "ფიშინგის კაუჭი",
      briefing:
        "თანამშრომელმა საეჭვო წერილი მიიღო. გააანალიზე სათაურები, დომენები და სწორად შეატყობინე.",
      target: "SOC Mail · incident-2026-1123",
    },
    {
      labId: "api-vault",
      chapter: "07",
      title: "API-ს სარდაფი",
      briefing:
        "Vault API-ში ობიექტებზე წვდომა არ მოწმდება. აჩვენე პრობლემა სიმულაციაში და დაიცავი ექსპორტი.",
      target: "Vault API · api.vault.test",
    },
    {
      labId: "ad-outpost",
      chapter: "08",
      title: "აქტიური დირექტორის ფორპოსტი",
      briefing: "პირველი დომენ-გამოძიება: სერვის-ანგარიში, SPN და სუსტი პაროლი ქსელის გასაღებია.",
      target: "AD Outpost · 10.10.20.10",
    },
    {
      labId: "container-escape",
      chapter: "09",
      title: "კონტეინერის ზღვარი",
      briefing:
        "კონტეინერიდან გასვლა მხოლოდ კონფიგურაციის შეცდომაზეა დამოკიდებული. იპოვე საზღვარი და დააფიქსირე.",
      target: "Container Node · 10.10.20.20",
    },
    {
      labId: "rustavi-ad",
      chapter: "10",
      title: "რუსთავის AD დომენი",
      briefing:
        "კორპორატიული ქსელის SMB-სერვისი ღიაა. აღმოაჩინე მომხმარებლები, ამოიღე ჰეშები სიმულაციიდან და აჩვენე პაროლის სისუსტე.",
      target: "Rustavi AD · 10.10.13.30",
    },
    {
      labId: "kazbegi-wifi",
      chapter: "11",
      title: "ყაზბეგის Wi-Fi ჰენდშეიკი",
      briefing:
        "დაჭერილია უკაბელო ქსელის ჰენდშეიკი. გააანალიზე capture.pcap და აჩვენე, რატომ არის WPA2-პაროლის სირთულე გადამწყვეტი.",
      target: "Kazbegi AP · capture.pcap",
    },
    {
      labId: "orbi-cloud",
      chapter: "12",
      title: "Orbi Cloud Bucket",
      briefing:
        "ღია S3 bucket-ში აღმოჩნდა შიდა ჩანაწერი. იპოვე გაჟონილი როლი და აჩვენე ზიანი მხოლოდ სასწავლო გარემოში.",
      target: "Orbi Cloud · orbi-lab-backups",
    },
    {
      labId: "vake-bof",
      chapter: "13",
      title: "ვაკის Buffer Overflow",
      briefing:
        "ძველ C-პროგრამა შეყვანას არ ზღუდავს. gdb-ში დააკვირდი სტეკს და აჩვენე, როგორ იცვლება კონტროლის ნაკადი.",
      target: "Vake Service · ./vake_service",
    },
    {
      labId: "metro-incident",
      chapter: "14",
      title: "თბილისის მეტროს ინციდენტი",
      briefing:
        "მეტროს სისტემაზე ransomware-ის ტრაფიკია დაჭერილი. Blue Team-ის როლში იპოვე C2-IP და დეშიფრაციის გასაღები.",
      target: "Metro SOC · metro-incident.pcap",
    },
  ],
  mascotLines: [
    { mood: "happy", text: "გუგა: კარგი ნაბიჯი! გააგრძელე, დეტექტივო." },
    { mood: "wow", text: "გუგა: დროშა აღებულია! ახალი მისია გველოდება." },
    { mood: "sad", text: "გუგა: ეს არ გამოვიდა — ლოგი კიდევ ერთხელ წაიკითხე." },
  ],
};

export const getMission = (labId: string) => campaign.missions.find((m) => m.labId === labId);

export const rankForXp = (xp: number) =>
  [...campaign.ranks].reverse().find((r) => xp >= r.xp) ?? campaign.ranks[0]!;
