export interface InitiativeItem {
  slug: string;
  title: string;
  category: "Soft Skills & Stage" | "Hard Skills & Careers" | "Execution & Startups" | "Wellness & Global";
  tagline: string;
  summary: string;
  whoFor: string;
  outcomes: string[];
  ctaLabel: string;
  ctaHref: string;
  accent: "indigo" | "cyan" | "ember" | "emerald";
}

export const INITIATIVES: InitiativeItem[] = [
  {
    slug: "core-student-community",
    title: "Core Student Community",
    category: "Soft Skills & Stage",
    tagline: "Mock Interviews, Contests & Peer Feedback",
    summary:
      "A 100% free global peer space across Engineering, Medical, Law, Management, Commerce, Arts & Sciences to beat stage fear and practice real-world speaking.",
    whoFor: "Undergraduate & postgraduate students across all streams",
    outcomes: ["Weekly structured debates & JAM rounds", "Peer-reviewed mock interviews", "Zero-judgment speaking practice"],
    ctaLabel: "Find Your Circle",
    ctaHref: "/matchmaker",
    accent: "indigo",
  },
  {
    slug: "interactup-professionals",
    title: "InteractUp Professionals",
    category: "Hard Skills & Careers",
    tagline: "Domain Circles, Networking & Career Moves",
    summary:
      "Online and offline networking circles for working professionals across Tech, Finance, Law, Consulting, and Management, including a Saving & Investment peer community.",
    whoFor: "Early-to-mid career professionals & graduates",
    outcomes: ["Cross-domain peer roundtables", "Freelancing & consulting leads", "City chapter weekend meetups"],
    ctaLabel: "Explore Events",
    ctaHref: "/events",
    accent: "cyan",
  },
  {
    slug: "fluency-weekend-sessions",
    title: "Fluency & Weekend Sessions",
    category: "Soft Skills & Stage",
    tagline: "Guided Soft & Interpersonal Skills Batches",
    summary:
      "Small-cohort interactive fluency chapters (including guided Monday/Wednesday slots capped at 4 participants for personalized attention).",
    whoFor: "Learners overcoming hesitation & building executive presence",
    outcomes: ["Small-group turncoat debates", "Extempore battle feedback", "Certificate of consistent fluency"],
    ctaLabel: "Join Active Events",
    ctaHref: "/events",
    accent: "indigo",
  },
  {
    slug: "mind-nutrients",
    title: "Mind Nutrients",
    category: "Hard Skills & Careers",
    tagline: "Valuations, AI Workflows & Policy Frameworks",
    summary:
      "Invite-only peer learning circles where batches of 6–7 curious builders research modern AI workflows, financial valuation, law, and strategy and teach 10-minute briefs to each other.",
    whoFor: "Self-driven analysts, builders & policy thinkers",
    outcomes: ["10-minute structured teach-backs", "Cross-disciplinary mental models", "Invite allocation pathway"],
    ctaLabel: "Explore Mind Nutrients",
    ctaHref: "/nutrients",
    accent: "cyan",
  },
  {
    slug: "live-projects",
    title: "Live Projects",
    category: "Execution & Startups",
    tagline: "Field Audits, Market Research & Campus Activation",
    summary:
      "Pan-India hands-on execution across 45+ cities—bridging classroom theory with verified industry deliverables for brands and enterprises.",
    whoFor: "Students seeking verifiable execution & corporate partners",
    outcomes: ["Physical inventory & store audits", "Primary youth consumer research", "Pan-India brand launches"],
    ctaLabel: "Inspect Live Projects",
    ctaHref: "/programs/live-projects",
    accent: "ember",
  },
  {
    slug: "inspiretalk-leadership",
    title: "InspireTalk (Leadership)",
    category: "Soft Skills & Stage",
    tagline: "Candid Dialogues with Leaders & Founders",
    summary:
      "Live interactive speaker series hosting founders, industry practitioners, and campus leaders for unfiltered Q&A and mentorship.",
    whoFor: "Aspiring student leaders & builders",
    outcomes: ["Direct founder Q&A access", "Real career & failure breakdowns", "Recorded archive highlights"],
    ctaLabel: "Watch Event Archive",
    ctaHref: "/events#gallery",
    accent: "indigo",
  },
  {
    slug: "theatre-group",
    title: "Theatre Group",
    category: "Soft Skills & Stage",
    tagline: "Stage Acting, Voice Modulation & Expression",
    summary:
      "Expressive arts, vocal projection, and body-language workshops designed to eliminate stage anxiety through theatre exercises.",
    whoFor: "Speakers, performers & creative storytellers",
    outcomes: ["Vocal projection & pause control", "Emotional storytelling on stage", "Confidence under spotlight"],
    ctaLabel: "Practice in Speaker Studio",
    ctaHref: "/speaker-studio",
    accent: "ember",
  },
  {
    slug: "linkedin-personal-branding",
    title: "LinkedIn Personal Branding",
    category: "Hard Skills & Careers",
    tagline: "Profile Architecture, CV Reviews & Authority",
    summary:
      "Hands-on profile teardowns, portfolio storytelling frameworks, and the Viral LinkedIn Portfolio Builder inside Streak Arena.",
    whoFor: "Job seekers, campus ambassadors & creators",
    outcomes: ["Recruiter-ready LinkedIn framing", "Milestone post templates", "Peer resume critiques"],
    ctaLabel: "Open Post Builder",
    ctaHref: "/streak",
    accent: "cyan",
  },
  {
    slug: "blueprint-syndicate",
    title: "Blueprint Syndicate",
    category: "Execution & Startups",
    tagline: "Build, Stress-Test & Validate New Ideas",
    summary:
      "Execution-focused pods where student builders prototype products, critique business models, and run rapid user-validation sprints.",
    whoFor: "Product builders & hackathon teams",
    outcomes: ["Structured MVP teardowns", "Rapid prototyping sprints", "Cross-campus team formation"],
    ctaLabel: "Open Startup Launchpad",
    ctaHref: "/startup",
    accent: "ember",
  },
  {
    slug: "startup-group",
    title: "Start-Up Group",
    category: "Execution & Startups",
    tagline: "Pitching Arenas, Summits & Co-Founder Matching",
    summary:
      "Connect early-stage founders with complementary co-founders, investor-style pitch feedback, and startup summit showcases.",
    whoFor: "Student founders & aspiring entrepreneurs",
    outcomes: ["Weekly accountability check-ins", "Pitch deck review", "Co-founder matchmaking portal"],
    ctaLabel: "Submit Pitch / Match",
    ctaHref: "/startup",
    accent: "ember",
  },
  {
    slug: "connect-circle",
    title: "Connect Circle",
    category: "Wellness & Global",
    tagline: "Genuine Friendships & Mental Wellbeing",
    summary:
      "Safe, welcoming city meetups and casual conversation circles where students build genuine friendships and decompress from academic pressure.",
    whoFor: "Anyone looking for a supportive peer community",
    outcomes: ["Zero-ego wellness mixers", "City chapter coffee meetups", "Peer emotional support"],
    ctaLabel: "Take Circle Quiz",
    ctaHref: "/matchmaker",
    accent: "emerald",
  },
  {
    slug: "interactup-social",
    title: "InteractUp Social",
    category: "Wellness & Global",
    tagline: "School Outreach & Community Care",
    summary:
      "Grassroots NGO volunteering drives coaching Tier-2/Tier-3 learners and school students in communication, confidence, and life skills.",
    whoFor: "Volunteers & social impact leaders",
    outcomes: ["Verified volunteering hours", "School communication workshops", "National Committee pathways"],
    ctaLabel: "Volunteer With Us",
    ctaHref: "/committee#benefits",
    accent: "emerald",
  },
  {
    slug: "interactup-international",
    title: "InteractUp International",
    category: "Wellness & Global",
    tagline: "Global Delegates, Summits & Cross-Border Dialogues",
    summary:
      "Cross-border public speaking rooms, international youth summits, and global delegation pathways for high-performing community members.",
    whoFor: "Global speakers & Immersion top performers",
    outcomes: ["International Youth Summit access", "Cross-cultural communication", "Global peer network"],
    ctaLabel: "Explore Immersion",
    ctaHref: "/immersion",
    accent: "cyan",
  },
];

export interface LiveProjectTrack {
  id: string;
  title: string;
  tag: string;
  summary: string;
  deliverables: string[];
  idealFor: string;
  metricsPreview: string;
}

export const LIVE_PROJECT_TRACKS: LiveProjectTrack[] = [
  {
    id: "mystery-audit",
    title: "Mystery Audit",
    tag: "Past Live Project",
    summary:
      "Unannounced store, branch, and customer-journey evaluations measuring service quality, compliance, and frontline responsiveness.",
    deliverables: ["Timestamped field checklists", "SOP adherence scorecards", "Store-level photographic evidence"],
    idealFor: "Retail chains, QSR brands & banking branches",
    metricsPreview: "45+ city auditor reach · Standardized rubric reporting",
  },
  {
    id: "fixed-asset-audit",
    title: "Fixed Asset Audit",
    tag: "Past Live Project",
    summary:
      "Physical verification, barcode/tag validation, and location-by-location reconciliation of enterprise equipment and infrastructure.",
    deliverables: ["Asset register reconciliation", "Discrepancy & condition logs", "Geo-tagged verification sheets"],
    idealFor: "Multi-site enterprises, warehouses & universities",
    metricsPreview: "Structured physical verification · Audit-ready CSV exports",
  },
  {
    id: "stock-audit",
    title: "Stock Audit",
    tag: "Past Live Project",
    summary:
      "Warehouse and retail physical inventory counts cross-checked against ERP ledgers to catch shrinkage, expiry, or SKU mismatches.",
    deliverables: ["SKU-level physical count", "Variance & damage report", "Fast-turnaround city deployment"],
    idealFor: "FMCG distributors, D2C dark stores & retail",
    metricsPreview: "Trained student audit squads · Multi-city execution",
  },
  {
    id: "market-youth-research",
    title: "Pan-India Market & Youth Research",
    tag: "Pan-India Track",
    summary:
      "Primary field surveys, retail shelf checks, and structured Gen-Z focus groups capturing authentic campus and city consumer insights.",
    deliverables: ["Primary survey datasets", "Qualitative campus focus notes", "Executive insight synthesis"],
    idealFor: "Consumer startups, D2C brands & research teams",
    metricsPreview: "Multi-discipline respondents across 45+ campuses",
  },
  {
    id: "campus-activation",
    title: "Campus Activation & Youth Awareness",
    tag: "Pan-India Track",
    summary:
      "On-ground college outreach, product trials, awareness campaigns, and ambassador sprints led by verified campus teams.",
    deliverables: ["On-campus engagement booths", "Verified sign-up/trial metrics", "Photo & reel documentation"],
    idealFor: "EdTech, fintech, lifestyle & consumer tech brands",
    metricsPreview: "High-trust student peer distribution",
  },
  {
    id: "corporate-competitions",
    title: "Corporate Collaborations & Competitions",
    tag: "Pan-India Track",
    summary:
      "End-to-end managed national case leagues, hackathons, and problem-solving challenges connecting brands with top problem-solvers.",
    deliverables: ["Custom problem statement design", "Multi-round jury & evaluation", "Talent pipeline shortlisting"],
    idealFor: "Hiring teams, innovation labs & CSR sponsors",
    metricsPreview: "Full funnel from awareness to finalist showcase",
  },
];

export const COLLEGE_BENEFITS = [
  {
    number: "01",
    title: "Campus Competitions",
    tag: "Skill & Leadership",
    description: "Host co-branded national debates, case leagues, and hackathons right on your campus.",
  },
  {
    number: "02",
    title: "R&D Integration",
    tag: "Campus R&D",
    description: "Bridge academic research with industry problem statements and interdisciplinary student sprints.",
  },
  {
    number: "03",
    title: "Campus Live Projects",
    tag: "Campus Impact",
    description: "Give your students direct access to real field audits, market research, and corporate briefs.",
  },
  {
    number: "04",
    title: "Campus Internships",
    tag: "Career Pathways",
    description: "Structured remote and project-based internship pipelines for top-performing chapter leads.",
  },
  {
    number: "05",
    title: "International Delegation Exposure",
    tag: "Global Delegates",
    description: "Pathways for standout students to represent their campus at international youth summits.",
  },
  {
    number: "06",
    title: "Campus Immersion Programs",
    tag: "New Delhi Flagship",
    description: "Tailored 2–7 day experiential New Delhi bootcamps blending simulations, market challenges, and culture.",
  },
  {
    number: "07",
    title: "Evolving Chapter Privileges",
    tag: "Partner Exclusives",
    description: "Priority invites to InspireTalks, faculty debrief insights, and custom campus onboarding support.",
  },
];

export interface MindGameItem {
  num: string;
  title: string;
  category: "Strategy & Logic" | "Technical & Market" | "Leadership & Ethics";
  focus: string;
}

export const IMMERSION_DATA = {
  pedagogy: [
    {
      step: "01",
      title: "Applied Simulation",
      desc: "Students step directly into live Delhi market challenges and high-stakes business roles.",
    },
    {
      step: "02",
      title: "Facilitated Debrief",
      desc: "Every simulation ends with structured reflection unpacking decisions, tradeoffs, and execution gaps.",
    },
    {
      step: "03",
      title: "360° Behavioural Observation",
      desc: "Trained facilitators track communication, teamwork, adaptability, and composure—not rote memory.",
    },
    {
      step: "04",
      title: "Faculty & Institutional Insights",
      desc: "Partner colleges receive cohort-level competency takeaways beyond traditional exam grades.",
    },
  ],
  competencies: [
    "Executive Presence",
    "Structured Problem Solving",
    "Negotiation & Persuasion",
    "Market Sizing & Field Research",
    "Cross-Functional Teamwork",
    "Crisis Composure",
    "Ethical Judgment",
    "Rapid Prototyping",
    "Financial & Resource Tradeoffs",
    "Public Speaking Under Time",
    "Consumer Empathy",
    "Initiative & Ownership",
  ],
  creditDimensions: [
    "Communication Clarity",
    "Strategic Foresight",
    "Execution Velocity",
    "Collaboration & Empathy",
    "Resource Allocation",
    "Adaptability Under Pressure",
    "Analytical Rigor",
    "Ethical Integrity",
  ],
  mindGames: [
    { num: "01", title: "The Sealed Brief", category: "Strategy & Logic", focus: "Rapid prioritization with incomplete data" },
    { num: "02", title: "Delhi Market Sprint", category: "Technical & Market", focus: "Live field pricing & customer discovery" },
    { num: "03", title: "Capital Crunch", category: "Technical & Market", focus: "InteractUp Credits allocation under scarcity" },
    { num: "04", title: "Zero-Slide Pitch", category: "Leadership & Ethics", focus: "Pure verbal persuasion & objection handling" },
    { num: "05", title: "Supply Chain Shock", category: "Strategy & Logic", focus: "Dynamic rerouting under sudden constraints" },
    { num: "06", title: "AdMack Live", category: "Technical & Market", focus: "Consumer positioning & creative campaign sprint" },
    { num: "07", title: "The Silent Negotiator", category: "Strategy & Logic", focus: "High-trust multi-party coalition building" },
    { num: "08", title: "Crisis War Room", category: "Leadership & Ethics", focus: "Public press briefing during reputational shock" },
    { num: "09", title: "Unit Economics Duel", category: "Technical & Market", focus: "Margin defense & rapid pricing architecture" },
    { num: "10", title: "Boardroom Ethics Dilemma", category: "Leadership & Ethics", focus: "Profit vs principle stakeholder defense" },
  ] as MindGameItem[],
  landmarks: [
    { name: "India Gate", note: "Evening heritage & cohort reflection walk" },
    { name: "Qutub Minar", note: "Architectural legacy exploration" },
    { name: "Humayun's Tomb", note: "UNESCO heritage & storytelling" },
    { name: "Lotus Temple", note: "Calm architectural contemplation" },
    { name: "Red Fort", note: "Historical leadership & perspective" },
    { name: "Connaught Place", note: "Live consumer & retail pulse" },
    { name: "National Museum", note: "Cultural & civilizational context" },
    { name: "Dilli Haat", note: "Artisan economy & negotiation field task" },
    { name: "Lodhi Art District", note: "Design, expression & urban culture" },
    { name: "Hauz Khas Village", note: "Boutique commerce & D2C observation" },
    { name: "Rashtrapati Bhavan Precinct", note: "Civic governance landmark view" },
    { name: "CyberHub / Innovation Corridor", note: "Modern corporate ecosystem tour" },
  ],
  scheduleTabs: [
    {
      id: "day1",
      label: "Day 1 · Arrival & Spark",
      items: [
        "Cohort welcome, briefing & InteractUp Credits onboarding",
        "Icebreaker Arena & 30-Second Stage Presence Calibration",
        "The Sealed Brief simulation + Facilitated Debrief",
        "Evening heritage walk & team bonding dinner",
      ],
    },
    {
      id: "day2",
      label: "Day 2 · Market & Execution",
      items: [
        "Flagship Field Simulation: The Real Delhi Market Challenge",
        "AdMack & Live Pitch Workshops",
        "Curated Mind Games (Capital Crunch & Crisis War Room)",
        "Live Acoustic Jam, Awards & Grand Finale",
      ],
    },
    {
      id: "day3",
      label: "Day 3 · Standard Check-Out",
      items: [
        "360° Behavioural Observation Feedback & Cohort Debrief",
        "Cultural landmark excursion",
        "Certificates, Top Performer invitations & departure",
      ],
    },
    {
      id: "extendable",
      label: "Extendable Days (Day 3–7+)",
      items: [
        "Custom industry visits & corporate mentorship roundtables",
        "Deep-dive Product / Case Marathon tracks",
        "Policy & Boardroom Ethics Hackathon",
        "Pathway nomination for International Youth Summit (Dec Edition)",
      ],
    },
  ],
  inclusions: [
    "Comfortable twin/triple-sharing accommodation in New Delhi",
    "Nutritious daily breakfast, lunch & dinner",
    "All simulation kits, mind-game briefs & facilitator sessions",
    "Curated Delhi field-challenge logistics & cultural visits",
    "InteractUp Credits behavioural assessment & cohort debrief",
    "Official Participation & Excellence Certificates",
    "Evening acoustic music & cohort finale experience",
    "Faculty coordinator insights summary",
  ],
  outcomes: [
    "Measurable jump in impromptu confidence & clarity",
    "Real market negotiation & consumer insight habits",
    "Cross-functional teamwork under real deadlines",
    "Structured decision-making with finite resources",
    "Crisis composure during live Q&A & mock press",
    "Portfolio-ready experiential credentials",
    "Peer network across campuses & disciplines",
    "Pathway to National Core & International Summit",
  ],
};

export const COMMITTEE_MEMBERS = [
  { name: "Megha", role: "President", focus: "Ecosystem Strategy & National Chapters", ring: 1 },
  { name: "Kritika", role: "Founder's Office", focus: "Institutional Partnerships & Operations", ring: 1 },
  { name: "Farahan", role: "Core Committee", focus: "Debates & Public Speaking Arenas", ring: 2 },
  { name: "Nishita", role: "Core Committee", focus: "Community Circles & Member Onboarding", ring: 2 },
  { name: "Indhuja", role: "Core Committee", focus: "Campus Outreach & R&D Collaborations", ring: 2 },
  { name: "Deven", role: "Core Committee", focus: "Live Projects & Field Operations", ring: 2 },
  { name: "Sai", role: "Core Committee", focus: "Technical Sprints & Product Initiatives", ring: 2 },
  { name: "Ananya", role: "Core Committee", focus: "Editorial, Branding & LinkedIn Growth", ring: 3 },
  { name: "Somyaditya", role: "Core Committee", focus: "Finance, Case Leagues & Valuation", ring: 3 },
  { name: "Vedika", role: "Core Committee", focus: "Connect Circle & Wellness Mixers", ring: 3 },
  { name: "Shreenithi Shanmuganathan", role: "Core Committee", focus: "South Chapters & Student Programs", ring: 3 },
];

export const COMMITTEE_PRIVILEGES = [
  {
    title: "Official Executive Offer Letter",
    desc: "Formal appointment documentation for your 2026–2027 national tenure.",
  },
  {
    title: "Certificate of Tenure Completion",
    desc: "Verified leadership credential acknowledging real community & project delivery.",
  },
  {
    title: "Letter of Recommendation (LOR)",
    desc: "Performance-backed recommendation for higher studies, fellowships, and careers.",
  },
  {
    title: "InteractUp Executive Alum Guild",
    desc: "Lifelong access to past core leaders, founders, and domain mentors.",
  },
  {
    title: "Leadership Incubation & Resource Support",
    desc: "Priority backing to pilot new student tracks, city chapters, and social initiatives.",
  },
  {
    title: "National Immersion & Summit Priority",
    desc: "Facilitator and delegate pathways across flagship New Delhi & global editions.",
  },
  {
    title: "Direct Founder's Office Mentorship",
    desc: "Hands-on operational experience running pan-India campaigns and live projects.",
  },
];

export const SPEAKER_TOPICS = [
  "AI won't replace you, someone using AI with clarity will.",
  "Why tier-2 and tier-3 campuses hold India's sharpest untapped builders.",
  "Should college attendance be replaced by live project output?",
  "One habit that quietly destroys confidence in a job interview.",
  "Is personal branding on LinkedIn authentic growth or performative noise?",
  "How to disagree with a senior leader without losing the room.",
  "Thirty seconds to pitch why your city deserves a startup summit.",
  "What textbooks never teach you about dealing with real customers.",
  "Failure in public is better than perfection in private.",
  "Explain your biggest strength without using any buzzwords.",
];

export const STREAK_TIERS = [
  { tier: "Bronze II", winsRequired: 0, badge: "Starter Voice", color: "#CD7F32", perk: "Entry into live debates & Speaker Studio" },
  { tier: "Bronze I", winsRequired: 2, badge: "Steady Speaker", color: "#E09F5A", perk: "Unlock Weekend Fluency priority slots" },
  { tier: "Silver II", winsRequired: 4, badge: "Stage Contender", color: "#94A3B8", perk: "Featured in Circle Matchmaker peer roster" },
  { tier: "Silver I", winsRequired: 7, badge: "Arena Lead", color: "#CBD5E1", perk: "Eligible to moderate JAM & Mock Press rounds" },
  { tier: "Gold II", winsRequired: 10, badge: "Nexus Orator", color: "#FBBF24", perk: "Priority shortlist for Live Projects & Internships" },
  { tier: "Gold I (Max)", winsRequired: 14, badge: "Sovereign Fellow", color: "#FDE047", perk: "National Showcase Invite & Verified LinkedIn Credential" },
];

export const GALLERY_REELS = [
  {
    id: "mock-press-1",
    category: "Debates & Battles",
    title: "Mock Press: High-Pressure Satire & Composure Simulation",
    duration: "04:12",
    format: "Mock Press",
    summary: "Speakers face rapid-fire media grilling while maintaining wit, calm pacing, and crisp framing.",
  },
  {
    id: "mock-press-2",
    category: "Leader Talks",
    title: "Mock Press: Policy & Public Representation Arena",
    duration: "05:40",
    format: "Policy Simulation",
    summary: "Structured defence of civic proposals against cross-examining campus journalists.",
  },
  {
    id: "jam-2-0",
    category: "Reels & Clips",
    title: "Reel: JAM 2.0 Speaking Clash — 60s Zero-Hesitation Battle",
    duration: "01:08",
    format: "JAM 2.0",
    summary: "Split-second topic pivots without repetition, hesitation, or deviation.",
  },
  {
    id: "delhi-immersion-clip",
    category: "Workshops & Meetups",
    title: "New Delhi Market Challenge — Cohort Field Debrief",
    duration: "03:25",
    format: "Immersion Recap",
    summary: "Student squads pitching live consumer discoveries after 4 hours in Delhi markets.",
  },
];

export const HOME_FAQS = [
  {
    q: "How can I practice public speaking online for free on InteractUp?",
    a: "Start immediately in our 30-Second Speaker Studio for instant impromptu prompts and pacing diagnostics, then join live Fluency Batches, Turncoat debates, and JAM 2.0 clashes for free.",
  },
  {
    q: "Can students and working professionals anywhere in the world join?",
    a: "Yes. InteractUp connects learners across Engineering, Medical, Law, Management, Commerce, Arts & Sciences as well as working professionals and founders across 45+ cities and global online rooms.",
  },
  {
    q: "How does InteractUp help overcome stage fear and speaking anxiety?",
    a: "By pairing zero-judgment small cohorts (like 4-person Fluency Chapters) and progressive 30-second drills with Connect Circle wellness spaces so confidence builds organically.",
  },
  {
    q: "How can universities or companies partner with InteractUp?",
    a: "Colleges can apply for an official Campus Chapter or New Delhi University Immersion cohort, while brands can launch Live Audits, Market Research, or Sponsored Case Competitions directly through our dedicated partner flows.",
  },
];

export const CONTACT_LINKS = {
  whatsappDirect: "https://wa.me/918383848516",
  whatsappNumber: "+91 83838 48516",
  whatsappCommunity: "https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0",
  linkedin: "https://www.linkedin.com/company/interactup/",
  instagram: "https://www.instagram.com/interactup/",
};
