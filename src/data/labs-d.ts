import type { Lab } from "./types";

export const labRustaviAd: Lab = {
  id: "rustavi-ad",
  title: "Rustavi AD Domain",
  difficulty: "საშუალო",
  kind: "Windows · Active Directory · SMB · NTLM",
  ip: "10.10.13.30",
  story:
    "რუსთავის ფიქტიური კომპანიის ტესტ-დომენში კორპორატიული ქსელის გატეხვის სიმულაციაა. SMB-სერვისის არასწორი კონფიგურაციის გამო გაზიარებულ ფაილებში NTLM-ჰეშები აღმოჩნდა. ჰეშები ლოკალურად გატეხე john-ით ან hashcat-ით და იპოვე სასწავლო დომენის დროშა.",
  startCtx: "local",
  prompts: {
    local: "kali@kali:~$",
  },
  intro:
    "სამიზნე: 10.10.13.30 (მხოლოდ სიმულაცია)\nხელსაწყოები: enum4linux, smbclient, cat, john, hashcat\nჩაწერე `help` ან `hint`.",
  helpText:
    "ნაბიჯები:\n  enum4linux -a 10.10.13.30\n  smbclient -L //10.10.13.30\n  smbclient //10.10.13.30/public -N\n  cat notes.txt; cat ntlm.txt\n  john --wordlist=/usr/share/wordlists/rockyou.txt ntlm.txt\n  hashcat -m 1000 ntlm.txt /usr/share/wordlists/rockyou.txt",
  tasks: [
    {
      id: "smb-port",
      q: "რომელი TCP-პორტია გახსნილი SMB-სთვის?",
      answer: ["445"],
      hint: "enum4linux -a 10.10.13.30",
      xp: 10,
    },
    {
      id: "share",
      q: "რომელი გაზიარებული რესურსია ანონიმურად ხელმისაწვდომი?",
      answer: ["public"],
      hint: "smbclient -L //10.10.13.30",
      xp: 15,
    },
    {
      id: "account",
      q: "რომელი ანგარიშის NTLM-ჰეში მოიპოვე?",
      answer: ["svc_report"],
      hint: "ჩამოტვირთე ფაილები და წაიკითხე notes.txt.",
      xp: 15,
    },
    {
      id: "password",
      q: "რა არის აღმოჩენილი სასწავლო პაროლი john-ის გამომავალში?",
      answer: ["rustavi2026"],
      hint: "john --wordlist=/usr/share/wordlists/rockyou.txt ntlm.txt",
      xp: 20,
    },
    {
      id: "flag",
      q: "დომენის საბოლოო GEO-დროშა hashcat-ის შედეგიდან?",
      answer: ["geo{ntlm_hash_cracked_offline}"],
      hint: "hashcat -m 1000 ntlm.txt /usr/share/wordlists/rockyou.txt",
      xp: 30,
    },
  ],
  rules: [
    {
      re: /^enum4linux\b.*10\.10\.13\.30$/,
      out: `============================================
|  SMB ენუმერაცია: 10.10.13.30              |
============================================
SMB session წარმატებულია 445 პორტზე.
Domain: RUSTAVI-LAB
Users: administrator, svc_report, guest
(ყველა მონაცემი სასწავლო სიმულაციაა.)`,
      set: ["smb_enum"],
    },
    {
      re: /^smbclient\s+-L\s+\/\/10\.10\.13\.30$/,
      out: `Sharename       Type      Comment
---------       ----      -------
public          Disk      საერთო დოკუმენტები
IPC$            IPC       Remote IPC
(ანონიმური წვდომა მხოლოდ public-ზეა დაშვებული.)`,
      set: ["shares"],
    },
    {
      re: /^smbclient\s+\/\/10\.10\.13\.30\/public(?:\s+-N)?$/,
      out: `smb: \\> ls
  notes.txt                     A  214  Nov 21 14:02
  ntlm.txt                      A  128  Nov 21 14:05
smb: \\> get notes.txt
smb: \\> get ntlm.txt
(ფაილები ჩამოტვირთულია ლოკალურ სიმულაციაში.)`,
      set: ["got_files"],
    },
    {
      re: /^cat\s+notes\.txt$/,
      need: ["got_files"],
      out: `შენიშვნა ადმინისტრისგან:
ანგარიში svc_report კვლავ იყენებს ძველ NTLM-ჰეშს.
ჰეში დროებით შენახულია ntlm.txt-ში — გადაამოწმე ლოკალურად.`,
    },
    {
      re: /^cat\s+ntlm\.txt$/,
      need: ["got_files"],
      out: "svc_report:simulated:00112233445566778899aabbccddeeff:0102030405060708",
    },
    {
      re: /^john\b.*ntlm\.txt$/,
      need: ["got_files"],
      out: `Using default input encoding: UTF-8
Loaded 1 password hash (NT [MD4 256/256 AVX2 8x3])
rustavi2026      (svc_report)
Session completed.
(პაროლი გამოცნობილია მხოლოდ სასწავლო wordlist-ით.)`,
      set: ["cracked_password"],
    },
    {
      re: /^hashcat\b.*-m\s*1000.*ntlm\.txt.*rockyou.*$/,
      need: ["got_files"],
      out: `hashcat (v6.2.6) starting...
svc_report:rustavi2026
Status...........: Cracked
დომენის დროშა: GEO{ntlm_hash_cracked_offline}
(ყველაფერი ხდება იზოლირებულ სიმულაციაში.)`,
      set: ["domain_flag"],
    },
    { re: /^cat\s+/, out: "cat: ფაილი ვერ მოიძებნა — ჯერ SMB-დან ჩამოტვირთე." },
    { re: /^smbclient\b/, out: "გამოიყენე: smbclient //10.10.13.30/public -N" },
    { re: /^enum4linux\b/, out: "გამოიყენე: enum4linux -a 10.10.13.30" },
  ],
};

export const labKazbegiWifi: Lab = {
  id: "kazbegi-wifi",
  title: "Kazbegi Wi-Fi Handshake",
  difficulty: "მარტივი",
  kind: "უკაბელო · Handshake · ოფლაინი ანალიზი",
  ip: "monitor://wlan0",
  story:
    "ყაზბეგის სასტუმროს სასწავლო Wi-Fi-ქსელის სიმულაცია. airodump-ng-ით აღმოაჩინე ქსელი, შეინახე handshake capture.pcap-ში და aircrack-ng-ით გატეხე პაროლი wordlist-ის გამოყენებით. რეალურ ქსელებზე ზემოქმედება არ ხდება.",
  startCtx: "local",
  prompts: {
    local: "kali@kali:~$",
  },
  intro:
    "ინტერფეისი: wlan0 (მხოლოდ სიმულაცია)\nბრძანებები: airodump-ng, aircrack-ng; ფაილები: capture.pcap, wordlist\nჩაწერე `help` ან `hint`.",
  helpText:
    "ნაბიჯები:\n  airodump-ng wlan0\n  airodump-ng --write capture wlan0\n  aircrack-ng capture.pcap -w wordlist\n(ყველა შედეგი სასწავლო მონაცემია.)",
  tasks: [
    {
      id: "bssid",
      q: "რომელი BSSID ჩანს სკანირებისას?",
      answer: ["aa:bb:cc:dd:ee:ff"],
      hint: "airodump-ng wlan0",
      xp: 10,
    },
    {
      id: "ssid",
      q: "რომელ SSID ეკუთვნის ამ BSSID-ს?",
      answer: ["kazbegi-guest"],
      hint: "აირჩიე ხაზი BSSID-ით aa:bb:cc:dd:ee:ff.",
      xp: 10,
    },
    {
      id: "capture",
      q: "რომელ ფაილში შეინახე handshake?",
      answer: ["capture.pcap"],
      hint: "airodump-ng --write capture wlan0",
      xp: 15,
    },
    {
      id: "passphrase",
      q: "რა არის სასწავლო Wi-Fi პაროლი wordlist-ით?",
      answer: ["kazbegi2026"],
      hint: "aircrack-ng capture.pcap -w wordlist",
      xp: 20,
    },
    {
      id: "flag",
      q: "საბოლოო GEO-დროშა aircrack-ng-ის შედეგიდან?",
      answer: ["geo{handshake_is_offline_crackable}"],
      hint: "იხილე aircrack-ng-ის ბოლო ხაზი.",
      xp: 25,
    },
  ],
  rules: [
    {
      re: /^airodump-ng\s+wlan0$/,
      out: `CH  SSID              BSSID              PWR  ENC
6   kazbegi-guest      AA:BB:CC:DD:EE:FF  -42  WPA2
11  hotel-office       00:11:22:33:44:55  -71  WPA2
(სკანირება შესრულებულია სასწავლო მონაცემებზე.)`,
      set: ["scan"],
    },
    {
      re: /^airodump-ng\s+--write\s+capture\s+wlan0$/,
      need: ["scan"],
      out: `Writing packets to capture-01.pcap ...
4-Way Handshake captured for AA:BB:CC:DD:EE:FF
სასწავლო ასლი მზადაა: capture.pcap`,
      set: ["handshake"],
    },
    {
      re: /^aircrack-ng\s+capture\.pcap\s+-w\s+wordlist$/,
      need: ["handshake"],
      out: `Opening capture.pcap
1 handshake captured
Testing passwords from wordlist ...
KEY FOUND! [ kazbegi2026 ]
GEO{handshake_is_offline_crackable}
(პაროლი მხოლოდ სიმულაციის wordlist-იდანაა.)`,
      set: ["wifi_flag"],
    },
    { re: /^airodump-ng\b/, out: "ჯერ გაუშვი: airodump-ng wlan0" },
    { re: /^aircrack-ng\b/, out: "ჯერ შეინახე handshake: airodump-ng --write capture wlan0" },
  ],
};

export const labOrbiCloud: Lab = {
  id: "orbi-cloud",
  title: "Orbi Cloud Bucket",
  difficulty: "საშუალო",
  kind: "Cloud · S3 · Metadata · კონფიგურაციის შეცდომა",
  ip: "sim://s3.orbi-lab.local",
  story:
    "Orbi Cloud-ის ღრუბლოვანი გარემო მთლიანად სიმულაციაა — ნამდვილი ანგარიშები არ გამოიყენება. საჯაროდ ჩანს bucket-ის სია, ხოლო გადმოწერილ შენიშვნაში მითითებულია მეტამონაცემების სერვისი. იპოვე დემო-როლი და მისი საშუალებით გახსენი დახურული bucket.",
  startCtx: "local",
  prompts: {
    local: "kali@kali:~$",
  },
  intro:
    "ღრუბლოვანი სიმულაცია: sim://s3.orbi-lab.local\nბრძანებები: aws s3 ls, aws s3 cp, curl metadata service, cat\nჩაწერე `help` ან `hint`.",
  helpText:
    "ნაბიჯები:\n  aws s3 ls\n  aws s3 ls s3://orbi-lab-backups\n  aws s3 cp s3://orbi-lab-backups/notes.txt notes.txt\n  cat notes.txt\n  curl http://metadata.orbi-lab.local/latest/meta-data/iam/security-credentials/\n  curl http://metadata.orbi-lab.local/latest/meta-data/iam/security-credentials/OrbiLabRole\n  aws s3 ls s3://orbi-lab-private\n  aws s3 cp s3://orbi-lab-private/flag.txt flag.txt\n  cat flag.txt",
  tasks: [
    {
      id: "bucket",
      q: "რომელი bucket ჩანს საჯარო სიაში?",
      answer: ["orbi-lab-backups"],
      hint: "aws s3 ls",
      xp: 10,
    },
    {
      id: "file",
      q: "რომელი ფაილია ამ bucket-ში?",
      answer: ["notes.txt"],
      hint: "aws s3 ls s3://orbi-lab-backups",
      xp: 10,
    },
    {
      id: "role",
      q: "რომელი დემო-როლის სახელი ბრუნდება მეტამონაცემების სერვისიდან?",
      answer: ["OrbiLabRole"],
      hint: "curl http://metadata.orbi-lab.local/latest/meta-data/iam/security-credentials/",
      xp: 15,
    },
    {
      id: "private",
      q: "რომელი დახურული bucket გახდა ხელმისაწვდომი დემო-ტოკენით?",
      answer: ["orbi-lab-private"],
      hint: "მიიღე დემო-ტოკენი და გაიმეორე aws s3 ls.",
      xp: 20,
    },
    {
      id: "flag",
      q: "საბოლოო GEO-დროშა დახურული bucket-ის ფაილიდან?",
      answer: ["geo{public_bucket_leaks_metadata}"],
      hint: "aws s3 cp s3://orbi-lab-private/flag.txt flag.txt, შემდეგ cat flag.txt",
      xp: 30,
    },
  ],
  rules: [
    {
      re: /^aws\s+s3\s+ls\s+s3:\/\/orbi-lab-private$/,
      need: ["token"],
      out: `2026-11-21 12:40  flag.txt
(დახურული bucket გაიხსნა მხოლოდ სიმულაციის დემო-ტოკენით.)`,
      set: ["private_listed"],
    },
    {
      re: /^aws\s+s3\s+cp\s+s3:\/\/orbi-lab-private\/flag\.txt\s+flag\.txt$/,
      need: ["private_listed"],
      out: "download: s3://orbi-lab-private/flag.txt -> ./flag.txt (სასწავლო ასლი)",
      set: ["got_flag"],
    },
    {
      re: /^aws\s+s3\s+ls\s+s3:\/\/orbi-lab-backups$/,
      out: "2026-11-20 09:15  notes.txt",
      set: ["backups_listed"],
    },
    {
      re: /^aws\s+s3\s+cp\s+s3:\/\/orbi-lab-backups\/notes\.txt\s+notes\.txt$/,
      out: "download: s3://orbi-lab-backups/notes.txt -> ./notes.txt (სასწავლო ასლი)",
      set: ["got_notes"],
    },
    {
      re: /^curl\s+http:\/\/metadata\.orbi-lab\.local\/latest\/meta-data\/iam\/security-credentials\/OrbiLabRole$/,
      need: ["meta_role"],
      out: `AccessKeyId: SIMULATED-ACCESS-KEY
SecretAccessKey: SIMULATED-SECRET
Token: SIMULATED-TOKEN
(ყველა მნიშვნელობა სასწავლოა და არ მუშაობს რეალურ სერვისზე.)`,
      set: ["token"],
    },
    {
      re: /^curl\s+http:\/\/metadata\.orbi-lab\.local\/latest\/meta-data\/iam\/security-credentials\/$/,
      out: `OrbiLabRole
(მხოლოდ სიმულაცია: როლის სახელი მიღებულია ადგილობრივი მეტამონაცემებიდან.)`,
      set: ["meta_role"],
    },
    {
      re: /^cat\s+flag\.txt$/,
      need: ["got_flag"],
      out: "GEO{public_bucket_leaks_metadata}",
    },
    {
      re: /^cat\s+notes\.txt$/,
      need: ["got_notes"],
      out: `შენიშვნა: დემო-გარემოს მეტამონაცემები ხელმისაწვდომია აქ:
http://metadata.orbi-lab.local/latest/meta-data/iam/security-credentials/
არ გამოიყენო ეს მითითება რეალურ გარემოზე.`,
    },
    {
      re: /^aws\s+s3\s+ls$/,
      out: `2026-11-20 09:10  orbi-lab-backups
2026-11-21 12:35  orbi-lab-private (AccessDenied)
(სიის გამოტანა თავად არის კონფიგურაციის პრობლემა.)`,
    },
    { re: /^aws\s+s3\s+ls\b/, out: "AccessDenied — ჯერ არ გაქვს სიმულაციის დემო-ტოკენი." },
    {
      re: /^aws\s+s3\s+cp\b/,
      out: "გამოიყენე ზუსტი გზა: aws s3 cp s3://orbi-lab-backups/notes.txt notes.txt",
    },
    {
      re: /^curl\b.*metadata\.orbi-lab\.local/,
      out: "მიმართულება არ არის ამოცნობილი — იხილე help.",
    },
  ],
};

export const labVakeBof: Lab = {
  id: "vake-bof",
  title: "Vake Buffer Overflow",
  difficulty: "რთული",
  kind: "ბინარული · დებაგერი · გადავსების სიმულაცია",
  ip: "sim://vake-binary",
  story:
    "ვაკის ლაბორატორიის ფიქტიური ბინარული პროგრამა მხოლოდ სიმულაციაში არსებობს. gdb-ით აკვირდი კრაშს, python -c პატერნით დაადგინე გადავსების ზომა და მიიღე სასწავლო flag{root_shell_pwned}. რეალური პროცესები არ ეხება.",
  startCtx: "local",
  prompts: {
    local: "kali@kali:~/vake$",
    gdb: "(gdb)",
  },
  intro:
    "ბინარული: ./vake_service (მხოლოდ სიმულაცია)\nბრძანებები: gdb, run, python -c pattern\nჩაწერე `help` ან `hint`.",
  helpText:
    'ნაბიჯები:\n  gdb ./vake_service\n  run\n  python -c "print(pattern)"\n  run $(python -c "print(pattern)")\n(ყველა შედეგი იზოლირებული სასწავლო გარემოდანაა.)',
  tasks: [
    {
      id: "debugger",
      q: "რომელი დებაგერი გამოიყენე ბინარულის გასახსნელად?",
      answer: ["gdb"],
      hint: "gdb ./vake_service",
      xp: 10,
    },
    {
      id: "crash",
      q: "რომელ მისამართზე მოხდა კრაში პირველი run-ით?",
      answer: ["0x41414141"],
      hint: "gdb-ში გაუშვი run.",
      xp: 15,
    },
    {
      id: "pattern-size",
      q: "რა ზომის პატერნი დაბეჭდა python -c-მ?",
      answer: ["72"],
      hint: 'python -c "print(pattern)"',
      xp: 15,
    },
    {
      id: "binary-flag",
      q: "სასწავლო ბინარულის flag?",
      answer: ["flag{root_shell_pwned}"],
      hint: "გაიმეორე run პატერნით.",
      xp: 25,
    },
    {
      id: "flag",
      q: "საბოლოო GEO-დროშა სიმულაციის ბოლოს?",
      answer: ["geo{overflow_offset_found_simulated}"],
      hint: 'იხილე ბოლო ორი ხაზი run $(python -c "print(pattern)")-ის შემდეგ.',
      xp: 30,
    },
  ],
  rules: [
    {
      re: /^gdb\s+\.\/vake_service$/,
      out: `Reading symbols from ./vake_service...done.
(gdb) — იზოლირებული სასწავლო ბინარული
ბრძანება: run`,
      goto: "gdb",
      set: ["in_gdb"],
    },
    {
      ctx: ["local", "gdb"],
      re: /^python\s+-c\s+["']print\(["']?pattern["']?\)["']$/,
      out: `Aa0Aa1Aa2Aa3Aa4Aa5Aa6Aa7Aa8Aa9Ab0Ab1Ab2Ab3Ab4Ab5Ab6Ab7Ab8Ab9
პატერნის ზომა: 72 ბაიტი (სასწავლო მნიშვნელობა).`,
      set: ["pattern"],
    },
    {
      ctx: ["gdb"],
      re: /^run\s+\$\(python\s+-c\s+["']print\(["']?pattern["']?\)["']\)$/,
      need: ["pattern"],
      out: `Program received signal SIGSEGV, simulated.
Offset determined: 72
flag{root_shell_pwned}
GEO{overflow_offset_found_simulated}
(სიმულაცია დასრულდა — რეალური shell არ გახსნილა.)`,
      set: ["pwned"],
    },
    {
      ctx: ["gdb"],
      re: /^run\s+pattern$/,
      need: ["pattern"],
      out: "Instruction pointer-ში ჩანს პატერნის ნაწილი; გადავსების ოფსეტი: 72.",
      set: ["offset"],
    },
    {
      ctx: ["gdb"],
      re: /^run$/,
      out: `Starting program: ./vake_service
Program received signal SIGSEGV at 0x41414141
(კრაში მოხდა კონტროლირებად სასწავლო გარემოში.)`,
      set: ["crashed"],
    },
    { ctx: ["gdb"], re: /^run\b/, out: 'ჯერ შექმენი პატერნი: python -c "print(pattern)"' },
    { ctx: ["local"], re: /^run\b/, out: "ჯერ გახსნი ბინარული: gdb ./vake_service" },
    {
      ctx: ["gdb"],
      re: /^(quit|exit)$/,
      out: "სიმულაციის გასვლა.",
      goto: "local",
    },
  ],
};

export const labMetroIncident: Lab = {
  id: "metro-incident",
  title: "Tbilisi Metro Incident",
  difficulty: "საშუალო",
  kind: "Blue Team · PCAP · C2 · გაშიფვრის გასაღები",
  ip: "pcap://metro-2026-1123",
  story:
    "თბილისის მეტროს ფიქტიური SOC-გუნდი იძიებს ინციდენტს ფაილით metro-incident.pcap. capinfos-ით შეამოწმე ჩანაწერი, tshark-ით იპოვე C2 IP და strings-ით ამოიღე გაშიფვრის გასაღები. ყველა IP და მონაცემი სასწავლოა.",
  startCtx: "local",
  prompts: {
    local: "analyst@soc:~$",
  },
  intro:
    "ფაილი: metro-incident.pcap (სასწავლო ჩანაწერი)\nბრძანებები: capinfos, tshark, strings\nჩაწერე `help` ან `hint`.",
  helpText:
    'ნაბიჯები:\n  capinfos metro-incident.pcap\n  tshark -r metro-incident.pcap -q -z io,phs\n  tshark -r metro-incident.pcap -Y "ip.addr == 203.0.113.44"\n  strings metro-incident.pcap | grep -i key\n  tshark -r metro-incident.pcap -Y "http" -T fields -e text',
  tasks: [
    {
      id: "packets",
      q: "რამდენი პაკეტია ჩანაწერში?",
      answer: ["1842"],
      hint: "capinfos metro-incident.pcap",
      xp: 10,
    },
    {
      id: "protocol",
      q: "რომელი პროტოკოლი დომინირებს ჩანაწერში?",
      answer: ["tcp"],
      hint: "tshark -r metro-incident.pcap -q -z io,phs",
      xp: 10,
    },
    {
      id: "c2",
      q: "რომელი C2 IP-სკენ მიდის საეჭვო ტრაფიკი?",
      answer: ["203.0.113.44"],
      hint: "გაფილტრე ip.addr == 203.0.113.44.",
      xp: 20,
    },
    {
      id: "key",
      q: "რომელი გაშიფვრის გასაღები ჩანს strings-ის გამომავალში?",
      answer: ["metro-decrypt-2026"],
      hint: "strings metro-incident.pcap | grep -i key",
      xp: 20,
    },
    {
      id: "flag",
      q: "საბოლოო GEO-დროშა HTTP-ტრაფიკიდან?",
      answer: ["geo{pcap_reveals_c2_and_key}"],
      hint: 'tshark -r metro-incident.pcap -Y "http" -T fields -e text',
      xp: 30,
    },
  ],
  rules: [
    {
      re: /^capinfos\s+metro-incident\.pcap$/,
      out: `File name:           metro-incident.pcap
Number of packets:   1842
Capture duration:    312 seconds
Encapsulation:       Ethernet
(სასწავლო ჩანაწერი, რეალური მოძრაობა არ არის.)`,
      set: ["capture_info"],
    },
    {
      re: /^tshark\s+-r\s+metro-incident\.pcap\s+-Y\s+["']http["'](?:\s+-T\s+fields(?:\s+-e\s+\S+)*)?$/,
      need: ["key", "c2"],
      out: `GET /beacon HTTP/1.1
Host: metro-lab.internal
X-Note: GEO{pcap_reveals_c2_and_key}
(დროშა ამოღებულია მხოლოდ სიმულაციის HTTP-ტრაფიკიდან.)`,
      set: ["incident_flag"],
    },
    {
      re: /^tshark\s+-r\s+metro-incident\.pcap\s+-Y\s+["']ip\.addr\s*==\s*203\.0\.113\.44["']$/,
      out: `42  12.004  sim-client -> 203.0.113.44  TCP  512  beacon
43  17.118  sim-client -> 203.0.113.44  TCP  488  beacon
(203.0.113.44 არის სასწავლო C2 მისამართი TEST-NET-3 დიაპაზონიდან.)`,
      set: ["c2"],
    },
    {
      re: /^tshark\s+-r\s+metro-incident\.pcap\s+-q\s+-z\s+io,phs$/,
      out: `Protocol Hierarchy Statistics
  eth                                  1842 packets
    ip                                 1809 packets
      tcp                               1712 packets
      udp                                 97 packets
    arp                                   33 packets
(დომინირებს TCP.)`,
      set: ["protocols"],
    },
    {
      re: /^strings\s+metro-incident\.pcap\s*\|\s*grep\s+-i\s+["']?key["']?$/,
      out: `DECRYPT_KEY=metro-decrypt-2026
(გასაღები მხოლოდ სასწავლო ჩანაწერშია.)`,
      set: ["key"],
    },
    {
      re: /^strings\s+metro-incident\.pcap$/,
      out: `metro-lab.internal
DECRYPT_KEY=metro-decrypt-2026
beacon
(ბევრი ტექნიკური ხაზი — გამოიყენე grep.)`,
    },
    { re: /^capinfos\b/, out: "გამოიყენე: capinfos metro-incident.pcap" },
    { re: /^tshark\b/, out: "გამოიყენე tshark -r metro-incident.pcap ... — იხილე help." },
    { re: /^strings\b/, out: "გამოიყენე: strings metro-incident.pcap | grep -i key" },
  ],
};
