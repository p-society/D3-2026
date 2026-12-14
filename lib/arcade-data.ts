export type AvatarId = "mario" | "male" | "female" | "ninja" | "boxer" | "spaceman";

export interface AvatarDefinition {
  id: AvatarId;
  name: string;
  title: string;
  cost: number;
  initiallyUnlocked: boolean;
  description: string;
  accentColor: string;
}

export const AVATARS: AvatarDefinition[] = [
  {
    id: "mario",
    name: "SUPER MARIO '85",
    title: "DEFAULT // 1985 HERO",
    cost: 0,
    initiallyUnlocked: true,
    description: "Original 1985 Mushroom Kingdom plumber ready for World 1-1.",
    accentColor: "#d82800",
  },
  {
    id: "male",
    name: "MALE ADVENTURER",
    title: "PLAYER 01 // EXPLORER",
    cost: 0,
    initiallyUnlocked: true,
    description: "Classic red-capped arcade runner ready to conquer every world.",
    accentColor: "#ef4444",
  },
  {
    id: "female",
    name: "FEMALE ADVENTURER",
    title: "PLAYER 02 // TRAILBLAZER",
    cost: 0,
    initiallyUnlocked: true,
    description: "Fearless cyber-arcade explorer built for speed and precision.",
    accentColor: "#ec4899",
  },
  {
    id: "ninja",
    name: "SHADOW NINJA",
    title: "UNLOCKABLE // STEALTH",
    cost: 50,
    initiallyUnlocked: false,
    description: "Swift 8-bit shinobi armed with crimson headband and agile leaps.",
    accentColor: "#6366f1",
  },
  {
    id: "boxer",
    name: "ARCADE BOXER",
    title: "UNLOCKABLE // BRAWLER",
    cost: 50,
    initiallyUnlocked: false,
    description: "Heavy-hitting ring champion with golden gloves and iron stance.",
    accentColor: "#f59e0b",
  },
  {
    id: "spaceman",
    name: "STAR SPACEMAN",
    title: "UNLOCKABLE // COSMONAUT",
    cost: 70,
    initiallyUnlocked: false,
    description: "Galactic visor-equipped voyager built for deep-space sectors.",
    accentColor: "#06b6d4",
  },
];

export type WorldId =
  | "home"
  | "events"
  | "about"
  | "merch"
  | "sponsors"
  | "partners"
  | "contact";

export interface WorldDefinition {
  id: WorldId;
  number: string;
  label: string;
  shortName: string;
  gameTheme: string;
  href: string;
  accent: string;
  hudBg: string;
  hudBorder: string;
}

export const WORLDS: WorldDefinition[] = [
  {
    id: "home",
    number: "01",
    label: "D³ FEST // HOME",
    shortName: "Home",
    gameTheme: "Home",
    href: "/",
    accent: "#fbbf24",
    hudBg: "rgba(18, 36, 82, 0.92)",
    hudBorder: "#fbbf24",
  },
  {
    id: "events",
    number: "02",
    label: "D³ FEST // EVENTS",
    shortName: "Events",
    gameTheme: "Events",
    href: "/events",
    accent: "#ffe600",
    hudBg: "rgba(5, 8, 28, 0.94)",
    hudBorder: "#2563eb",
  },
  {
    id: "about",
    number: "03",
    label: "D³ FEST // ABOUT",
    shortName: "About",
    gameTheme: "About",
    href: "/about",
    accent: "#f97316",
    hudBg: "rgba(24, 12, 10, 0.94)",
    hudBorder: "#ea580c",
  },
  {
    id: "merch",
    number: "04",
    label: "D³ FEST // MERCH",
    shortName: "Merch",
    gameTheme: "Merch",
    href: "/merch",
    accent: "#2563eb",
    hudBg: "rgba(254, 252, 232, 0.96)",
    hudBorder: "#3b82f6",
  },
  {
    id: "sponsors",
    number: "05",
    label: "D³ FEST // SPONSORS",
    shortName: "Sponsors",
    gameTheme: "Sponsors",
    href: "/sponsors",
    accent: "#39ff14",
    hudBg: "rgba(4, 10, 14, 0.94)",
    hudBorder: "#39ff14",
  },
  {
    id: "partners",
    number: "06",
    label: "D³ FEST // PARTNERS",
    shortName: "Partners",
    gameTheme: "Partners",
    href: "/partners",
    accent: "#ff007f",
    hudBg: "rgba(16, 6, 30, 0.94)",
    hudBorder: "#ff007f",
  },
  {
    id: "contact",
    number: "07",
    label: "D³ FEST // CONTACT",
    shortName: "Contact",
    gameTheme: "Contact",
    href: "/contact",
    accent: "#00f0ff",
    hudBg: "rgba(5, 2, 12, 0.95)",
    hudBorder: "#00f0ff",
  },
];

export type AchievementId =
  | "first-steps"
  | "ghost-hunter"
  | "sponsor-slayer"
  | "world-traveller"
  | "treasure-hunter"
  | "arcade-explorer"
  | "quest-planner"
  | "pacman-master"
  | "konami-master";

export type ArcadeThemeId = "neon" | "gameboy" | "synthwave" | "amber" | "clean";

export interface ArcadeThemeDefinition {
  id: ArcadeThemeId;
  name: string;
  cost: number;
  previewColor: string;
  description: string;
}

export const ARCADE_THEMES: ArcadeThemeDefinition[] = [
  {
    id: "neon",
    name: "NEON ARCADE",
    cost: 0,
    previewColor: "#00f0ff",
    description: "Signature D³ cyber-arcade neon palette.",
  },
  {
    id: "gameboy",
    name: "DMG-01 GREEN",
    cost: 20,
    previewColor: "#8bac0f",
    description: "Classic 1989 handheld phosphor olive tint.",
  },
  {
    id: "synthwave",
    name: "SYNTHWAVE '84",
    cost: 30,
    previewColor: "#ff007f",
    description: "Deep vaporwave magenta & sunset overdrive.",
  },
  {
    id: "amber",
    name: "AMBER TERMINAL",
    cost: 30,
    previewColor: "#ffb000",
    description: "Warm 80s phosphor CRT terminal glow.",
  },
  {
    id: "clean",
    name: "CRISP MODERN",
    cost: 0,
    previewColor: "#ffffff",
    description: "Zero scanlines, maximum readability.",
  },
];

export const BONUS_PORTALS = [
  {
    id: "schedule",
    label: "QUEST LOG // 4-DAY SCHEDULE",
    shortName: "Schedule",
    href: "/schedule",
    accent: "#00f0ff",
    badge: "TIMELINE",
  },
  {
    id: "gallery",
    label: "MEMORY VAULT // PHOTO GALLERY",
    shortName: "Gallery",
    href: "/gallery",
    accent: "#ffe600",
    badge: "ARCHIVE",
  },
] as const;

export interface AchievementDefinition {
  id: AchievementId;
  name: string;
  description: string;
  reward: number;
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: "first-steps",
    name: "First Steps",
    description: "Enter the Mushroom Kingdom on the Home world.",
    reward: 5,
  },
  {
    id: "ghost-hunter",
    name: "Ghost Hunter",
    description: "Discover all 4 event-category ghosts in the Pac-Maze.",
    reward: 15,
  },
  {
    id: "sponsor-slayer",
    name: "Sponsor Slayer",
    description: "Clear the entire alien formation on the Sponsors world.",
    reward: 20,
  },
  {
    id: "world-traveller",
    name: "World Traveller",
    description: "Visit all 7 Arcadeverse worlds.",
    reward: 15,
  },
  {
    id: "treasure-hunter",
    name: "Treasure Hunter",
    description: "Collect 20 unique coins across the Arcadeverse.",
    reward: 10,
  },
  {
    id: "arcade-explorer",
    name: "Arcade Explorer",
    description: "Find all 4 hidden coins in About and Merch.",
    reward: 15,
  },
  {
    id: "quest-planner",
    name: "Quest Planner",
    description: "Save 3+ events to My Quests on the Events page.",
    reward: 15,
  },
  {
    id: "pacman-master",
    name: "Maze Champion",
    description: "Complete a full level in D³ Pac-Man on the Events page.",
    reward: 25,
  },
  {
    id: "konami-master",
    name: "Up-Up-Down-Down",
    description: "Entered the secret Konami Code (↑↑↓↓←→←→BA).",
    reward: 100,
  },
];

export const HIDDEN_COIN_IDS = [
  "about-coin-1",
  "about-coin-2",
  "about-coin-3",
  "merch-coin-1",
] as const;

export const EVENT_GHOST_IDS = ["blinky", "pinky", "inky", "clyde"] as const;
export type GhostId = (typeof EVENT_GHOST_IDS)[number];

export const SPONSOR_WAVE_IDS = [
  "wave-1",
  "wave-2",
  "wave-3",
  "wave-4",
  "wave-5",
] as const;

export interface MerchItem {
  id: string;
  name: string;
  category: string;
  price: string;
  tag: string;
  tagColor: string;
  image: string;
  description: string;
  sizes?: string[];
  availability: string;
}

export const MERCH_ITEMS: MerchItem[] = [
  {
    id: "hoodie",
    name: "CYBERPUNK GLITCH HOODIE",
    category: "LIMITED APPAREL",
    price: "₹899",
    tag: "HOT DROP",
    tagColor: "bg-[#ff007f] text-white",
    image: "/assets/box2.png",
    description:
      "Heavyweight 380 GSM fleece hoodie with glowing cybernetic screen print on back and retro pixel sleeve accents.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    availability: "PRE-ORDER OPENING SOON",
  },
  {
    id: "mug",
    name: "RETRO CHIPTUNE MUG",
    category: "ACCESSORIES",
    price: "₹299",
    tag: "EXCLUSIVE",
    tagColor: "bg-[#00f0ff] text-black",
    image: "/assets/mug.png",
    description:
      "Ceramic matte-black arcade mug with heat-reactive Pac-Man stage graphics.",
    sizes: ["350 ML"],
    availability: "PRE-ORDER OPENING SOON",
  },
  {
    id: "stickers",
    name: "8-BIT STICKER BUNDLE PACK",
    category: "COLLECTIBLES",
    price: "₹149",
    tag: "POPULAR",
    tagColor: "bg-[#ffe600] text-black",
    image: "/assets/laptop.png",
    description:
      "15x holographic weatherproof vinyl stickers featuring D³ Fest 2026 pixel avatars, ghosts, and tech logos.",
    sizes: ["PACK OF 15"],
    availability: "PRE-ORDER OPENING SOON",
  },
  {
    id: "flag",
    name: "VICTORY PENNANT FLAG",
    category: "SOUVENIR",
    price: "₹199",
    tag: "FLAGSHIP",
    tagColor: "bg-[#39ff14] text-black",
    image: "/assets/red falg.png",
    description: "Felt arcade tournament pennant with embroidered retro badge.",
    sizes: ["STANDARD"],
    availability: "PRE-ORDER OPENING SOON",
  },
];

export interface PartnerProfile {
  id: string;
  role: "co-organiser" | "community-partner";
  code: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  logo?: string;
  accent: string;
  highlights: string[];
  links: { label: string; url: string }[];
}

export const PARTNERS_DATA: PartnerProfile[] = [
  {
    id: "techsoc-iiitbh",
    role: "co-organiser",
    code: "CO-ORG // 01",
    name: "TECHNICAL SOCIETY (TECHSOC), IIIT BHUBANESWAR",
    shortName: "TECHSOC",
    tagline: "SOFTWARE, HACKATHONS & INNOVATION",
    description:
      "The official Technical Society of IIIT Bhubaneswar, orchestrating national hackathons (Craft N Code '26), competitive programming duels (Code Kombat), cybersecurity CTFs, and industry tech dialogues.",
    logo: "/assets/techsoc.jpg",
    accent: "#00f0ff",
    highlights: [
      "24-Hour National Hackathon",
      "ICPC-Style 1v1 Coding Battles",
      "Cybersecurity CTF & Design Sprints",
    ],
    links: [
      {
        label: "LinkedIn",
        url: "https://www.linkedin.com/company/tech-society-iiitbh/",
      },
      { label: "Instagram", url: "https://instagram.com/d3fest.iiitbh" },
    ],
  },
  {
    id: "ars-iiitbh",
    role: "co-organiser",
    code: "CO-ORG // 02",
    name: "THE AUTOMATION & ROBOTICS SOCIETY (TARS), IIIT BHUBANESWAR",
    shortName: "TARS",
    tagline: "ROBOTICS, DRONES & EMBEDDED HARDWARE",
    description:
      "The Automation and Robotics Society (TARS) of IIIT Bhubaneswar, engineering combat RoboSoccer bots, FPV drone races, all-terrain rovers, disaster-rescue bots, and the hands-on Experience Center.",
    logo: "/assets/tars.jpg",
    accent: "#ff7bf5",
    highlights: [
      "Bot Bowl & Robo Rash Arenas",
      "Flytron FPV Drone Racing",
      "Buildathon & MechLab.io",
    ],
    links: [
      { label: "Instagram", url: "https://www.instagram.com/tars_iiit_bbsr/" },
    ],
  },
  {
    id: "coding-club-rvce",
    role: "co-organiser",
    code: "CO-ORG // 03",
    name: "CODING CLUB — R.V. COLLEGE OF ENGINEERING (RVCE)",
    shortName: "CODING CLUB",
    tagline: "R.V. COLLEGE OF ENGINEERING, BENGALURU (KARNATAKA) • ANIKA U BHAT (PRESIDENT)",
    description: "Coding Club RVCE at R.V. College of Engineering, Bengaluru — Co-organizer partnering with D³ Fest 2026.",
    logo: "/assets/CC_10_Years_Logo_Black.png",
    accent: "#38bdf8",
    highlights: ["R.V. College of Engineering (RVCE)", "Anika U Bhat (President)"],
    links: [
      { label: "Instagram", url: "https://www.instagram.com/codingclubrvce/" },
      { label: "LinkedIn", url: "https://in.linkedin.com/company/coding-club-rvce" },
    ],
  },
  {
    id: "gdg-rvitm",
    role: "co-organiser",
    code: "CO-ORG // 04",
    name: "GDG — RV INSTITUTE OF TECHNOLOGY AND MANAGEMENT (RVITM)",
    shortName: "GDG RVITM",
    tagline: "RV INSTITUTE OF TECHNOLOGY AND MANAGEMENT, BENGALURU (KARNATAKA)",
    description: "Google Developer Group at RV Institute of Technology and Management — Co-organizer partnering with D³ Fest 2026.",
    logo: "/assets/rvitm.jpeg",
    accent: "#22c55e",
    highlights: ["RV Institute of Technology & Management"],
    links: [
      { label: "Instagram", url: "https://www.instagram.com/gdg.rvitm?stkn=MWJ2Y3ZlYzZwd2h1bg==" },
      { label: "LinkedIn", url: "https://www.linkedin.com/company/gdg-rvitm/" },
    ],
  },
  {
    id: "codeclub-ju",
    role: "co-organiser",
    code: "CO-ORG // 05",
    name: "CODECLUB — JADAVPUR UNIVERSITY (JU)",
    shortName: "CODECLUB JU",
    tagline: "JADAVPUR UNIVERSITY, KOLKATA • SAYAN GUPTA (ML LEAD)",
    description: "CodeClub at Jadavpur University — Co-organizer partnering with D³ Fest 2026.",
    logo: "/assets/CodingClubJU.jpeg",
    accent: "#a855f7",
    highlights: ["Jadavpur University", "Sayan Gupta (ML Lead)"],
    links: [],
  },
  {
    id: "fractal-iet-lucknow",
    role: "co-organiser",
    code: "CO-ORG // 06",
    name: "FRACTAL — INSTITUTE OF ENGINEERING & TECHNOLOGY (IET), LUCKNOW",
    shortName: "FRACTAL",
    tagline: "INSTITUTE OF ENGINEERING & TECHNOLOGY, LUCKNOW (UP) • ABHIJEET BALLABH (COORDINATOR)",
    description: "Fractal at Institute of Engineering & Technology, Lucknow — Co-organizer partnering with D³ Fest 2026.",
    logo: "/assets/iet_lucknow.jpeg",
    accent: "#ec4899",
    highlights: ["IET Lucknow (UP)", "Abhijeet Ballabh (Coordinator)"],
    links: [],
  },
  {
    id: "sstc-chhattisgarh",
    role: "co-organiser",
    code: "CO-ORG // 07",
    name: "SHRI SHANKARACHARYA TECHNICAL CAMPUS (SSTC), BHILAI",
    shortName: "SSTC",
    tagline: "CHHATTISGARH",
    description: "Shri Shankaracharya Technical Campus (SSTC), Bhilai, Chhattisgarh — Co-organizer partnering with D³ Fest 2026.",
    logo: "/assets/SSTC.png",
    accent: "#eab308",
    highlights: ["SSTC Bhilai (Chhattisgarh)"],
    links: [],
  },
  {
    id: "ignitex-rcciit",
    role: "co-organiser",
    code: "CO-ORG // 08",
    name: "IGNITEX CLUB — RCC INSTITUTE OF INFORMATION TECHNOLOGY (RCCIIT)",
    shortName: "IGNITEX",
    tagline: "RCC INSTITUTE OF INFORMATION TECHNOLOGY, KOLKATA • NILOTPAL GUHA (CHIEF LEAD) • TILAK SADHUKHAN (VICE LEAD)",
    description: "IgniteX Club at RCC Institute of Information Technology (RCCIIT) — Co-organizer partnering with D³ Fest 2026.",
    logo: "/assets/ignitex.png",
    accent: "#f97316",
    highlights: [
      "Nilotpal Guha, Chief Lead",
      "Tilak Sadhukhan, Vice Lead",
    ],
    links: [],
  },
  {
    id: "cosmos-jec",
    role: "co-organiser",
    code: "CO-ORG // 09",
    name: "COSMOS — JABALPUR ENGINEERING COLLEGE (JEC)",
    shortName: "COSMOS",
    tagline: "JABALPUR ENGINEERING COLLEGE (MADHYA PRADESH)",
    description:
      "Cosmos : The Science And Tech Community at Jabalpur Engineering College — Co-organizer partnering with D³ Fest 2026.",
    logo: "/assets/cosmos.png",
    accent: "#06b6d4",
    highlights: [
      "Jabalpur Engineering College (MP)",
      "The Science And Tech Community",
    ],
    links: [
      {
        label: "Instagram",
        url: "https://www.instagram.com/cosmos.jec?cnvx=OWZ2OWZ3MjZmemN6",
      },
    ],
  },
  {
    id: "eventopia",
    role: "community-partner",
    code: "PARTNER // 01",
    name: "EVENTOPIA",
    shortName: "EVENTOPIA",
    tagline: "OFFICIAL OUTREACH PARTNER FOR D³ 2026",
    description:
      "Official Outreach Partner for D³ Fest 2026, amplifying campus innovation, student competitions, and national participant discovery across India.",
    logo: "/assets/eventopia.png",
    accent: "#ffe600",
    highlights: [
      "Official Outreach Partner",
      "National Campus Amplification",
      "D³ 2026 Community Reach",
    ],
    links: [
      { label: "Outreach Inquiry", url: "mailto:dcube_techfest@iiit-bh.ac.in" },
    ],
  },
  {
    id: "gdgoc-vtu-belagavi",
    role: "community-partner",
    code: "PARTNER // 02",
    name: "GDG ON CAMPUS — VISVESVARAYA TECHNOLOGICAL UNIVERSITY (VTU), BELAGAVI",
    shortName: "GDGOC VTU",
    tagline: "VISVESVARAYA TECHNOLOGICAL UNIVERSITY, BELAGAVI (KARNATAKA) • PIYUSH S ANNIGERI (COMMUNITY ORGANIZER)",
    description: "Google Developer Groups on Campus at Visvesvaraya Technological University, Belagavi.",
    logo: "/assets/vtu_belagavi.jpeg",
    accent: "#10b981",
    highlights: ["VTU Belagavi (Karnataka)", "Piyush S Annigeri (Community Organizer)"],
    links: [
      { label: "Instagram", url: "https://www.instagram.com/gdgoc_vtu?gwpx=eDJhNjd3aTVpczd2" },
    ],
  },
  {
    id: "gdg-iiit-kalyani",
    role: "community-partner",
    code: "PARTNER // 03",
    name: "GDG ON CAMPUS — INDIAN INSTITUTE OF INFORMATION TECHNOLOGY (IIIT) KALYANI",
    shortName: "GDG KALYANI",
    tagline: "INDIAN INSTITUTE OF INFORMATION TECHNOLOGY KALYANI (WEST BENGAL) • SAKSHAM JAISWAL (ORGANISER/LEAD)",
    description: "GDG on Campus at Indian Institute of Information Technology (IIIT) Kalyani, supporting D³ Fest 2026.",
    logo: "/assets/iiit_kalyani.png",
    accent: "#06b6d4",
    highlights: ["IIIT Kalyani (West Bengal)", "Saksham Jaiswal (Organiser/Lead)"],
    links: [
      { label: "Community", url: "https://gdg.community.dev/gdg-on-campus-indian-institute-of-information-technology-kalyani-india/" },
      { label: "LinkedIn", url: "https://www.linkedin.com/company/gdg-iiit-kalyani/?viewAsMember=true" },
      { label: "Instagram", url: "https://www.instagram.com/gdgiiitkalyani/?next=%2F" },
      { label: "X", url: "https://x.com/gdsciiitkalyani" },
      { label: "Discord", url: "https://discord.gg/BP6rPGfujM" },
      { label: "Linktree", url: "https://gdgiiitk.bio.link/" },
    ],
  },
  {
    id: "iiit-naya-raipur",
    role: "community-partner",
    code: "PARTNER // 04",
    name: "INTERNATIONAL INSTITUTE OF INFORMATION TECHNOLOGY (IIIT) NAYA RAIPUR",
    shortName: "IIIT NR",
    tagline: "NAYA RAIPUR (CHHATTISGARH)",
    description: "Dr. Shyama Prasad Mukherjee International Institute of Information Technology, Naya Raipur — Community partner supporting D³ Fest 2026.",
    logo: "/assets/iiitnayaraipur.png",
    accent: "#8b5cf6",
    highlights: ["IIIT Naya Raipur (Chhattisgarh)"],
    links: [],
  },
  {
    id: "iiit-raichur",
    role: "community-partner",
    code: "PARTNER // 05",
    name: "INDIAN INSTITUTE OF INFORMATION TECHNOLOGY (IIIT) RAICHUR",
    shortName: "IIIT RAICHUR",
    tagline: "RAICHUR (KARNATAKA)",
    description: "Indian Institute of Information Technology, Raichur — Community partner supporting D³ Fest 2026.",
    logo: "/assets/iiit_raichur.jpeg",
    accent: "#f43f5e",
    highlights: ["IIIT Raichur (Karnataka)"],
    links: [],
  },
  {
    id: "nfsu-gandhinagar",
    role: "community-partner",
    code: "PARTNER // 06",
    name: "NATIONAL FORENSIC SCIENCES UNIVERSITY (NFSU), GANDHINAGAR",
    shortName: "NFSU",
    tagline: "GANDHINAGAR (GUJARAT)",
    description: "National Forensic Sciences University, Gandhinagar — Community partner supporting D³ Fest 2026.",
    logo: "/assets/nfsu.jpeg",
    accent: "#0ea5e9",
    highlights: ["NFSU Gandhinagar (Gujarat)"],
    links: [],
  },
];

export const ACCOMMODATION_INFO = {
  facilities: [
    {
      title: "HOSTEL RESIDENCE",
      desc: "Safe and comfortable on-campus hostel accommodation with beddings and clean amenities for outstation participants.",
    },
    {
      title: "HIGH-SPEED CAMPUS WI-FI",
      desc: "Gigabit uninterrupted Wi-Fi coverage across all hackathon arenas, labs, and dormitories.",
    },
    {
      title: "24x7 MESS & FOOD COURT",
      desc: "Hygienic meals, snacks, midnight coffee, and energy beverage stations throughout the fest days.",
    },
  ],
  travelModes: [
    {
      type: "VIA RAILWAY",
      name: "Bhubaneswar Railway Station (BBS)",
      distance: "Approx. 16 km from IIIT Bhubaneswar",
      instructions:
        "Direct auto-rickshaws, app cabs (Ola/Uber), and local buses available 24/7 to Gothapatna campus.",
    },
    {
      type: "VIA FLIGHT",
      name: "Biju Patnaik International Airport (BBI)",
      distance: "Approx. 18 km from IIIT Bhubaneswar",
      instructions:
        "Prepaid taxis and airport cabs take approx. 30-40 minutes via NH16 / Chandaka road.",
    },
  ],
  faqs: [
    {
      q: "WHEN CAN OUTSTATION TEAMS CHECK IN?",
      a: "Check-in opens from the morning of the day before the events begin. Volunteer desks at the main gate will assist your team.",
    },
    {
      q: "IS ACCOMMODATION FREE FOR HACKATHON PARTICIPANTS?",
      a: "Yes, shortlisted hackathon teams participating in Craft N Code '26 get complimentary on-campus accommodation and food.",
    },
    {
      q: "WHAT SHOULD I CARRY WITH ME?",
      a: "Valid College Photo ID Card, Government ID (Aadhaar/Passport), laptops, chargers, extension boards, and essential toiletries.",
    },
  ],
};

export const CONTACT_COMMITTEES = [
  {
    role: "FEST CONVENOR",
    name: "Lead Coordinator",
    email: "convenor.d3@iiit-bh.ac.in",
    phone: "+91 98765 43210",
    category: "General Enquiries",
    accent: "#00f0ff",
  },
  {
    role: "TECHNICAL HEAD",
    name: "Hackathon & Arena Lead",
    email: "tech.d3@iiit-bh.ac.in",
    phone: "+91 91234 56789",
    category: "Event Enquiries",
    accent: "#ff007f",
  },
  {
    role: "PUBLIC RELATIONS & SPONSORSHIPS",
    name: "Outreach Lead",
    email: "pr.d3@iiit-bh.ac.in",
    phone: "+91 99887 76655",
    category: "Sponsorship Enquiries",
    accent: "#ffe600",
  },
];

export const GALLERY_IMAGES: { src: string; title: string }[] = [
  { src: "/gallery/DSC_0146.JPG", title: "Arena Keynote & Crowd" },
  { src: "/gallery/DSC_0231.JPG", title: "TechFest Stage Moments" },
  { src: "/gallery/DSC_0233.JPG", title: "Coding & Robotics Action" },
  { src: "/gallery/DSC_0245.JPG", title: "IIIT-BH Campus Energy" },
  { src: "/gallery/DSC_0260.JPG", title: "Innovation Showcase" },
  { src: "/gallery/DSC_0365.JPG", title: "Robotics Challenge" },
  { src: "/gallery/DSC_0368.JPG", title: "Team Collaboration" },
  { src: "/gallery/DSC_1648.jpg", title: "Hackathon Night Sprint" },
  { src: "/gallery/DSC_1651.jpg", title: "Builder Booths" },
  { src: "/gallery/DSC_1655.jpg", title: "Hardware Prototyping" },
  { src: "/gallery/DSC_1931.JPG", title: "Main Auditorium Session" },
  { src: "/gallery/DSC_2072.JPG", title: "Competitor Spotlight" },
  { src: "/gallery/DSC_2131.JPG", title: "Champion Felicitation" },
  { src: "/gallery/DSC_2176.JPG", title: "Closing Ceremony" },
  { src: "/gallery/DSC_2180.JPG", title: "Fest Highlights" },
  { src: "/gallery/DSC_2275.JPG", title: "D³ Community" },
];
