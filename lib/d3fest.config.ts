export interface StateRound {
  state: string;
  link: string;
}

export interface EventItem {
  id: string;
  level: string; // e.g. "LEVEL 01", "LEVEL 02", "LEVEL 03", etc.
  title: string;
  subtitle: string;
  category: string;
  description: string;
  date: string; // Default: "TBA"
  time: string; // Default: "TBA"
  venue: string; // Default: "TBA"
  prize?: string; // Default: "TBA"
  unstopLink?: string; // Optional Unstop URL; if missing/empty => "COMING SOON"
  stateRounds?: StateRound[]; // Specific to Craft N Code multi-state hackathon
  whatAwaits: string[];
  bannerBadge?: string; // e.g. "FIRST CHALLENGE AHEAD!"
  rulebookLink?: string;
  teamFormat?: string;
}

export const FEST_CONFIG = {
  name: "D³ FEST '26",
  motto: "DREAM. DARE. DEVELOP.",
  tagline: "East India's Biggest Techfest",
  organization: "IIIT Bhubaneswar",
  campus: "IIIT Bhubaneswar Campus, Gothapatna, Malipada, Bhubaneswar, Odisha 751003",
  contactEmails: [
    "dcube_techfest@iiit-bh.ac.in",
    "tech-society@iiit-bh.ac.in"
  ],
  socials: {
    instagram: "https://instagram.com/d3fest.iiitbh",
    linkedin: "https://www.linkedin.com/company/tech-society-iiitbh/",
    twitter: "https://x.com/techsociiitbh",
    website: "https://d3fest.techsoc-iiitbbsr.com",
  },
  stats: {
    participants: "3,200+",
    unstopImpressions: "12 Lakh+",
    websiteViews: "4 Lakh+",
    socialReach: "5 Lakh+",
    states: "15+",
    colleges: "70+",
    days: "4 Days"
  },
  events: [
    // ----------------- TECHNICAL COMPETITIONS -----------------
    {
      id: "craft-n-code",
      level: "LEVEL 01",
      title: "CRAFT N CODE '26",
      subtitle: "NATIONAL HACKATHON",
      category: "Tech events",
      description: "Gear up for the ultimate National level Hackathon! 24-hour non-stop hackathon inviting brilliant minds nationwide to build creative solutions and solve real-world challenges.",
      date: "5-6 Feb 2027",
      time: "4:00 PM",
      venue: "IIIT BBSR",
      prize: "₹50,000",
      teamFormat: "2 - 4 Members",
      rulebookLink: "https://drive.google.com/file/d/1iyiSNVeNCb1sEuLReG3oIY8hC8bFBZ0u/view",
      stateRounds: [
        { state: "Odisha", link: "https://unstop.com/hackathons/craft-n-code-odisha-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-iiit-1773246" },
        { state: "Chhattisgarh", link: "https://unstop.com/hackathons/craft-n-code-chattisgarh-international-institute-of-information-technology-iiit-bhubaneswar-1735451" },
        { state: "West Bengal", link: "https://unstop.com/hackathons/craft-n-code-west-bengal-international-institute-of-information-technology-iiit-bhubaneswar-1745935" },
        { state: "Tamil Nadu", link: "https://unstop.com/hackathons/craft-n-code-tamil-nadu-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology--1746234" },
        { state: "Delhi", link: "https://unstop.com/hackathons/craft-n-code-delhi-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-iiit--1746233" },
        { state: "Telangana", link: "https://unstop.com/hackathons/craft-n-code-telangana-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-i-1746232" },
        { state: "Haryana", link: "https://unstop.com/hackathons/craft-n-code-haryana-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-iii-1746142" },
        { state: "Madhya Pradesh", link: "https://unstop.com/hackathons/craft-n-code-madhya-pradesh-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technol-1831389" },
        { state: "Punjab", link: "https://unstop.com/hackathons/craft-n-code-punjab-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-iiit-1831394" },
        { state: "Andhra Pradesh", link: "https://unstop.com/hackathons/craft-n-code-andhra-pradesh-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technol-1831381" },
        { state: "Jharkhand", link: "https://unstop.com/hackathons/craft-n-code-jharkhand-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-i-1831390" },
        { state: "Bihar", link: "https://unstop.com/hackathons/craft-n-code-bihar-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-iiit--1831393" },
        { state: "Rajasthan", link: "https://unstop.com/hackathons/craft-n-code-rajasthan-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-i-1730314" },
        { state: "Karnataka", link: "https://unstop.com/hackathons/craft-n-code-karnataka-international-institute-of-information-technology-iiit-bhubaneswar-1745762" },
        { state: "Uttar Pradesh", link: "https://unstop.com/hackathons/craft-n-code-up-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-iiit-bhu-1730325" },
        { state: "Maharashtra", link: "https://unstop.com/hackathons/craft-n-code-maharashtra-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-1747120" },
        { state: "IIT-M BS", link: "https://unstop.com/hackathons/craft-n-code-iit-m-bs-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-ii-1868505" }
      ],
      whatAwaits: [
        "24 Hours Non-Stop Coding",
        "Real-World Problem Statements",
        "Software & Open Innovation Tracks",
        "Direct Mentorship & Swag"
      ],
      bannerBadge: "FIRST CHALLENGE AHEAD!"
    },
    {
      id: "code-kombat",
      level: "LEVEL 02",
      title: "CODE KOMBAT",
      subtitle: "ICPC-STYLE CODING BATTLE",
      category: "Tech events",
      description: "ICPC-inspired programming tournament where coders face off in intense algorithmic challenges. Real-time elimination format testing coding speed, precision, and edge-case handling.",
      date: "7 Feb 2027",
      time: "1:30 PM",
      venue: "IIIT BBSR",
      prize: "₹30,000",
      teamFormat: "3 Members",
      unstopLink: "https://unstop.com/hackathons/code-kombat-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-iiit-bhubane-1848744",
      rulebookLink: "https://drive.google.com/file/d/1iyiSNVeNCb1sEuLReG3oIY8hC8bFBZ0u/view",
      whatAwaits: [
        "3-Member ICPC-Style Teams",
        "3-Hour On-Campus Grand Finale",
        "Live Audience Arena Display",
        "Prove Your Algorithmic Skill"
      ],
      bannerBadge: "TEAM CODING SHOWDOWN!"
    },
    {
      id: "techxpo",
      level: "LEVEL 03",
      title: "TECHXPO",
      subtitle: "INNOVATION ON DISPLAY",
      category: "Tech events",
      description: "Curated exhibition where local startups, research labs, and student innovators showcase cutting-edge technology products and live prototypes to a nationwide audience.",
      date: "TBA",
      time: "TBA",
      venue: "IIIT BBSR",
      teamFormat: "1 - 5 Members (Startups / Teams)",
      unstopLink: "",
      rulebookLink: "https://drive.google.com/file/d/1iyiSNVeNCb1sEuLReG3oIY8hC8bFBZ0u/view",
      whatAwaits: [
        "Live Startup & Project Booths",
        "Hands-On Interactive Demos",
        "Investor & CXO Networking",
        "Groundbreaking Real Innovation"
      ],
      bannerBadge: "EXPLORE THE FUTURE"
    },
    {
      id: "ctf-arena",
      level: "LEVEL 04",
      title: "CTF ARENA",
      subtitle: "CYBERSEC DEFENSE BATTLE",
      category: "Tech events",
      description: "Demonstrate cybersecurity expertise in defending digital assets and combating national security threats, financial fraud, vulnerability exploitation, and cyberattacks.",
      date: "5-7 Feb 2027",
      time: "12:00 AM",
      venue: "IIIT BBSR",
      prize: "₹15,000",
      teamFormat: "2 - 3 Members",
      unstopLink: "https://unstop.com/hackathons/ctf-arena-international-institute-of-information-technology-iiit-bhubaneswar-1742226",
      whatAwaits: [
        "Reverse Engineering & Exploits",
        "Cryptography & Web Sec",
        "Real-Time Flag Capture",
        "Digital Forensics Gauntlet"
      ],
      bannerBadge: "CYBERSEC BATTLE!"
    },
    {
      id: "ui-ux-showdown",
      level: "LEVEL 05",
      title: "UI/UX SHOWDOWN",
      subtitle: "DIGITAL EXPERIENCE SPRINT",
      category: "Tech events",
      description: "Transform complex problem statements into intuitive, accessible, and aesthetically compelling UI/UX solutions emphasizing usability, accessibility, and design thinking.",
      date: "7 Feb 2027",
      time: "8:30 AM",
      venue: "IIIT BBSR",
      prize: "₹15,000",
      teamFormat: "3 Members",
      unstopLink: "https://unstop.com/hackathons/uiux-showdown-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-iiit-bhuba-1881125",
      whatAwaits: [
        "On-Spot Problem Statement Sprint",
        "Figma Wireframes & Prototype",
        "5-10 Min Live Jury Pitch",
        "₹15,000 Cash Prize Pool"
      ],
      bannerBadge: "DESIGN SPRINT!"
    },
    {
      id: "quantfest",
      level: "LEVEL 06",
      title: "QUANTFEST",
      subtitle: "NATIONAL QUANT FINANCE CHALLENGE",
      category: "Tech events",
      description: "National quantitative finance competition where teams apply mathematical modeling, statistics, and low-latency coding to price assets, manage risk, and build automated trading strategies.",
      date: "5 Feb 2027",
      time: "10:00 AM",
      venue: "IIIT BBSR",
      prize: "₹15,000",
      teamFormat: "1 - 3 Members",
      unstopLink: "https://unstop.com/hackathons/quantfest-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-iiit-bhubanesw-1868952",
      whatAwaits: [
        "48-Hour OHLCV Backtesting Round",
        "6-Hour Live Market Trading Finale",
        "Sharpe, Alpha & Drawdown Scoring",
        "₹15,000 Cash Prize Pool"
      ],
      bannerBadge: "ALGO TRADING ARENA!"
    },

    // ----------------- ROBOTICS EVENTS (TARS) -----------------
    {
      id: "bot-bowl",
      level: "LEVEL 07",
      title: "BOT BOWL",
      subtitle: "ROBOSOCCER CHAMPIONSHIP",
      category: "Robotics (Tars) events",
      description: "Adrenaline-charged RoboSoccer challenge where teams operate custom bots to dribble, pass, and score on a mini soccer field. Agility and engineering decide the victor.",
      date: "6 Feb 2027",
      time: "9:00 AM",
      venue: "IIIT BBSR",
      prize: "₹15,000",
      teamFormat: "2 - 4 Members",
      unstopLink: "https://unstop.com/competitions/botbowl-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-iiit-bhubanesw-1868685",
      whatAwaits: [
        "Fast-Paced Soccer Duels",
        "Tactical Bot Maneuvers",
        "Knockout Tournament Brackets",
        "Engineering Precision"
      ],
      bannerBadge: "ROBOSOCCER ARENA!"
    },
    {
      id: "flytron",
      level: "LEVEL 08",
      title: "FLYTRON",
      subtitle: "HIGH-SPEED DRONE RACING",
      category: "Robotics (Tars) events",
      description: "Navigate high-speed aerial obstacle courses where surgical precision meets throttle control. Dominate the skies in thrilling competitive heats.",
      date: "6 Feb 2027",
      time: "9:00 AM",
      venue: "IIIT BBSR",
      prize: "₹20,000",
      teamFormat: "2 - 4 Members",
      unstopLink: "https://unstop.com/competitions/flytron-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-iiit-bhubanesw-1868990",
      whatAwaits: [
        "Acrobatic Air Gates",
        "Precision Throttle Control",
        "High-Speed Lap Records",
        "FPV Drone Spectator Feed"
      ],
      bannerBadge: "RULE THE SKIES!"
    },
    {
      id: "robo-rash",
      level: "LEVEL 09",
      title: "ROBO RASH",
      subtitle: "ALL-TERRAIN ENDURANCE RUSH",
      category: "Robotics (Tars) events",
      description: "Navigate mobile robots through rugged multi-surface tracks featuring gravel, sand, turf, and steep slopes with maximum stability and record time.",
      date: "5 Feb 2027",
      time: "9:00 AM",
      venue: "IIIT BBSR",
      prize: "₹15,000",
      teamFormat: "2 - 4 Members",
      unstopLink: "https://unstop.com/competitions/robo-rash-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-iiit-bhubane-1868840",
      whatAwaits: [
        "Multi-Surface Terrain Tracks",
        "Steep Incline Challenges",
        "Durability & Suspension Tests",
        "Time-Attack Obstacle Run"
      ],
      bannerBadge: "ALL-TERRAIN CLASH!"
    },
    {
      id: "ground-zero",
      level: "LEVEL 10",
      title: "GROUND ZERO",
      subtitle: "DISASTER DETECTION QUEST",
      category: "Robotics (Tars) events",
      description: "Deploy robotic explorers into simulated disaster zones to traverse rubble, detect metallic hazards, locate hidden resources, and identify signs of human life.",
      date: "TBA",
      time: "TBA",
      venue: "IIIT BBSR",
      teamFormat: "2 - 4 Members",
      unstopLink: "",
      whatAwaits: [
        "Rugged Debris Traversal",
        "Target Sensor Recognition",
        "Emergency Search Protocol",
        "Autonomous Navigation"
      ],
      bannerBadge: "SEARCH & RESCUE!"
    },
    {
      id: "buildathon",
      level: "LEVEL 11",
      title: "BUILDATHON",
      subtitle: "HARDWARE & PROTOTYPE SPRINT",
      category: "Robotics (Tars) events",
      description: "A race against time to turn bold ideas into working solutions. Brainstorm, design, prototype, and present working electronics, software, or automation systems.",
      date: "6-7 Feb 2027",
      time: "12:00 AM",
      venue: "IIIT BBSR",
      prize: "₹25,000",
      teamFormat: "3 - 4 Members",
      unstopLink: "https://unstop.com/competitions/buildathon-d3-2026-tech-fest-iiit-bhubaneswar-international-institute-of-information-technology-iiit-bhuban-1867885",
      whatAwaits: [
        "18-Hour Hardware Hackathon",
        "Rapid Circuit Prototyping",
        "IoT & Automation Builds",
        "Live Functional Demonstration"
      ],
      bannerBadge: "PROTOTYPE RACE!"
    },
    {
      id: "experience-center",
      level: "LEVEL 12",
      title: "EXPERIENCE CENTER",
      subtitle: "STEP IN. EXPERIENCE THE FUTURE.",
      category: "Robotics (Tars) events",
      description: "An immersive zone where technology comes alive. Explore interactive demos, live robotics showcases, and hands-on automation experiences built by The Automation & Robotics Society.",
      date: "TBA",
      time: "TBA",
      venue: "IIIT BBSR",
      teamFormat: "Open to All",
      unstopLink: "",
      whatAwaits: [
        "Live Robotics Showcases",
        "Interactive Sensor Displays",
        "Automation Hands-On Demos",
        "Cutting-Edge Hardware R&D"
      ],
      bannerBadge: "STEP INTO FUTURE!"
    },

    // ----------------- WORKSHOPS & TALKS -----------------
    {
      id: "workshop-exe",
      level: "LEVEL 13",
      title: "WORKSHOP.EXE",
      subtitle: "MASTERCLASS IN FUTURE TECH",
      category: "Workshops & Tech Talk",
      description: "Engage in hands-on learning with top industry experts covering Artificial Intelligence (AI), Blockchain, Web3, Augmented Reality (AR), and Virtual Reality (VR).",
      date: "TBA",
      time: "TBA",
      venue: "IIIT BBSR",
      teamFormat: "Solo",
      unstopLink: "",
      whatAwaits: [
        "Hands-On Guided Labs",
        "AI & Web3 Practical Tooling",
        "Industry Best Practices",
        "Take-Home Project Blueprint"
      ],
      bannerBadge: "HANDS-ON LABS!"
    },
    {
      id: "dev-dialogue",
      level: "LEVEL 14",
      title: "DEV DIALOGUE",
      subtitle: "INSPIRATIONAL TECH TALK",
      category: "Workshops & Tech Talk",
      description: "Leading industry visionaries and tech innovators dive into the latest breakthrough trends, sparking new ideas, expanding horizons, and shaping the future.",
      date: "TBA",
      time: "TBA",
      venue: "IIIT BBSR",
      teamFormat: "Open to All",
      unstopLink: "",
      whatAwaits: [
        "Visionary Keynote Addresses",
        "Interactive Fireside Chats",
        "Audience Q&A Networking",
        "Front-Row Seat to Future Tech"
      ],
      bannerBadge: "INDUSTRY VISION!"
    },
    {
      id: "mechlab-io",
      level: "LEVEL 15",
      title: "MECHLAB.IO",
      subtitle: "EMBEDDED & AUTONOMOUS SYSTEMS",
      category: "Workshops & Tech Talk",
      description: "Comprehensive hands-on workshop presented by The Automation and Robotics Society on Embedded Systems, IoT, RPA, Computer Vision, and Autonomous Navigation.",
      date: "TBA",
      time: "TBA",
      venue: "IIIT BBSR",
      teamFormat: "Solo / Duo",
      unstopLink: "",
      whatAwaits: [
        "Microcontroller Programming",
        "Computer Vision & OpenCV",
        "IoT Sensor Integration",
        "Real-World Robotics Testing"
      ],
      bannerBadge: "TARS MASTERCLASS!"
    },

    // ----------------- CEREMONIES -----------------
    {
      id: "welcoming-ceremony",
      level: "LEVEL 16",
      title: "WELCOMING CEREMONY",
      subtitle: "GRAND INAUGURATION",
      category: "Ceremonies",
      description: "The official inauguration ceremony of D³ Fest 2026, unveiling 4 days of arcade engineering, special keynote announcements, and festivities.",
      date: "4 Feb 2027",
      time: "TBA",
      venue: "IIIT BBSR",
      teamFormat: "All Delegates",
      unstopLink: "",
      whatAwaits: [
        "Dignitary Keynote Addresses",
        "Official Fest Opening Ceremony",
        "Special Announcements & Surprises",
        "Opening Swag & Delegate Kits"
      ],
      bannerBadge: "GRAND OPENING!"
    },
    {
      id: "bits-of-past",
      level: "LEVEL 17",
      title: "BITS OF PAST",
      subtitle: "RETRO COMMUNITY CELEBRATION",
      category: "Ceremonies",
      description: "An inspiring retro retrospective and community celebration honoring tech evolution, student projects, and the timeless 80s arcade culture.",
      date: "TBA",
      time: "TBA",
      venue: "IIIT BBSR",
      teamFormat: "All Attendees",
      unstopLink: "",
      whatAwaits: [
        "Vintage Tech Gallery",
        "Retro High-Score Arcades",
        "Community Storytelling",
        "Nostalgia Music Jam"
      ],
      bannerBadge: "RETRO RETROSPECTIVE!"
    },
    {
      id: "closing-ceremony",
      level: "LEVEL 18",
      title: "CLOSING CEREMONY",
      subtitle: "AWARDS GALA & GRAND SURPRISE",
      category: "Ceremonies",
      description: "Summing up the fest with the announcement of the Grand Surprise, awards gala for tournament champions, and the official closing celebration.",
      date: "7 Feb 2027",
      time: "TBA",
      venue: "IIIT BBSR",
      teamFormat: "All Participants",
      unstopLink: "",
      whatAwaits: [
        "Champion Trophy Honors",
        "Grand Surprise Reveal",
        "Commemorative Certificates",
        "Official 2026 Fest Wrap-Up"
      ],
      bannerBadge: "GRAND FINALE!"
    }
  ]
};
