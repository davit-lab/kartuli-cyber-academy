import type { Avatar } from "./types";

export const DEFAULT_AVATAR_ID = "hoodie";

export const avatars: Avatar[] = [
  {
    id: "hoodie",
    name: "Hoodie ჰაკი",
    desc: "კლასიკური კაპიუშონი და ტერმინალის მწვანე შუქი — ყველა ოპერაციის დასაწყისი.",
    cost: 0,
    variant: "hoodie",
    tag: "უფასო",
  },
  {
    id: "ghost",
    name: "Ghost Shell",
    desc: "ჩრდილისფერი კაპიუშონი მათთვის, ვინც ლოგებში კვალს არ ტოვებს.",
    cost: 120,
    variant: "ghost",
    tag: "სტელსი",
  },
  {
    id: "visor",
    name: "Neon Visor",
    desc: "ნეონის ვიზორი ღამის სკანირებისთვის და საეჭვო პაკეტების დასაჭერად.",
    cost: 240,
    variant: "visor",
    tag: "დაზვერვა",
  },
  {
    id: "ninja",
    name: "Silent Ninja",
    desc: "ნიღაბი, რომელიც სახეს მალავს და კონცენტრაციას ზრდის.",
    cost: 420,
    variant: "ninja",
    tag: "ანონიმურობა",
  },
  {
    id: "admin",
    name: "Root Admin",
    desc: "გვირგვინი და მწვანე კაპიუშონი — სისტემაზე სრული კონტროლის ნიშანი.",
    cost: 700,
    variant: "admin",
    tag: "პრივილეგია",
  },
  {
    id: "cyber",
    name: "Cyber Samurai",
    desc: "ლურჯი ვიზორი და სქემები — რევერს-ინჟინერიის ოსტატის გამოსახულება.",
    cost: 1100,
    variant: "cyber",
    tag: "რევერსი",
  },
  {
    id: "legend",
    name: "Apex Operative",
    desc: "ოქროს გვირგვინი და საბრძოლო კაპიუშონი — უკანასკნელი ბოსის ავატარი.",
    cost: 1800,
    variant: "legend",
    tag: "ლეგენდა",
  },
];

export const getAvatar = (id: string) => avatars.find((a) => a.id === id);
