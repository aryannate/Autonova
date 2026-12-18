/**
 * All page copy in one place.
 * Anything marked [PLACEHOLDER] must be replaced with real, confirmed content before launch.
 */

// [PLACEHOLDER] contact email: replace with the real address.
export const CONTACT_EMAIL = "hello@example.com";

export const NAV_LINKS = [
  { href: "#services", label: "Services" },
  { href: "#process", label: "Process" },
  { href: "#work", label: "Work" },
] as const;

export const HERO = {
  // The h1 reads "We get your work done." The middle word cycles work → Kayro → カイロ.
  before: "We get your",
  after: "done.",
  words: [
    { text: "work" },
    { text: "Kayro" },
    { text: "カイロ", lang: "ja" },
  ],
  // [PLACEHOLDER] city: "local" can become the city name once confirmed.
  sub: "The best people from inside local agencies, working as one team on your web, apps, marketing and AI.",
  facts: [
    { label: "Services", value: "Build · Grow · AI" },
    { label: "Platforms", value: "Web · Android · iOS" },
    { label: "Team", value: "Top agency talent" },
    { label: "Brief", value: "Once, to one team" },
  ],
};

export const STATEMENT =
  "Every agency has a few people who do its best work. Finding them takes weeks. They already work with Kayro, so you brief us once and they get it done.";

export type Service = {
  title: string;
  category: "Build" | "Grow" | "AI";
  body: string;
  chips: string[];
};

export const SERVICES_HEAD = {
  title: ["We build, grow", "and automate."],
  lede: "Everything you'd hire four agencies for, from one brief. Each part of the job goes to the people who do it best.",
};

export const SERVICES: Service[] = [
  {
    title: "Web Development",
    category: "Build",
    body: "Marketing sites, web apps and online stores. Fast to load, easy to update and built to rank from day one.",
    chips: ["Marketing sites", "Web apps", "E-commerce", "CMS setup"],
  },
  {
    title: "App Development",
    category: "Build",
    body: "From idea to the app stores: product design, the app itself and the backend it runs on.",
    chips: ["Product design", "Cross-platform builds", "APIs and backends", "Store submission"],
  },
  {
    title: "Android Apps",
    category: "Build",
    body: "Native Android apps in Kotlin, tested on the devices your customers actually use.",
    chips: ["Kotlin", "Jetpack Compose", "Play Store release", "Device testing"],
  },
  {
    title: "iOS Apps",
    category: "Build",
    body: "Native iPhone and iPad apps in Swift, built to Apple's guidelines and ready for App Store review.",
    chips: ["Swift", "SwiftUI", "App Store release", "TestFlight betas"],
  },
  {
    title: "SEO",
    category: "Grow",
    body: "Technical fixes, content plans and links that move you up for the searches that bring in customers.",
    chips: ["Technical audit", "Keyword research", "On-page fixes", "Monthly reporting"],
  },
  {
    title: "Social Media Marketing",
    category: "Grow",
    body: "A content calendar, posts made for each platform, and someone answering the comments and DMs.",
    chips: ["Content calendar", "Short-form video", "Community management", "Monthly reports"],
  },
  {
    title: "Performance Marketing",
    category: "Grow",
    body: "Paid campaigns on Google, Meta and LinkedIn, tested every week and reported against cost per lead or sale.",
    chips: ["Google Ads", "Meta Ads", "LinkedIn Ads", "Conversion tracking"],
  },
  {
    title: "AI Integration",
    category: "AI",
    body: "AI built into the tools you already use: support assistants, document search and workflows that run on their own.",
    chips: ["Support assistants", "Document search", "Workflow automation", "CRM integration"],
  },
  {
    title: "AI Content & Ads",
    category: "AI",
    body: "Ad creative and content made with AI tools and checked by people. More versions to test, in less time.",
    chips: ["Ad variations", "Product visuals", "Video edits", "Copy testing"],
  },
];

export const PROCESS_HEAD = {
  title: ["One brief.", "One team."],
  lede: "Every project runs the same five steps, from the first call to ongoing support.",
};

export const PROCESS = [
  {
    title: "Discovery",
    sub: "Goals, audience, what exists",
    body: "A call to understand the business, the work and what a good result looks like.",
  },
  {
    title: "Plan",
    sub: "Scope, timeline, the right people",
    body: "We write the scope and pick the specialists for each part. You sign off before work starts.",
  },
  {
    title: "Build",
    sub: "Design, development, content",
    body: "Work happens in short cycles you can see and comment on as it goes.",
  },
  {
    title: "Launch",
    sub: "Release, tracking, handover",
    body: "We ship it, set up tracking and walk your team through everything.",
  },
  {
    title: "Support",
    sub: "Fixes, updates, what's next",
    body: "The same team stays on for fixes, updates and the next piece of work.",
  },
];

export const PROCESS_NOTE = {
  label: "Timeline",
  text: "Every timeline is agreed in the",
  em: "Plan step, before any work starts.",
};

export const WORK_HEAD = {
  title: "Selected work.",
  lede: "Case studies are being written up. These slots show the kind of projects we take on.",
};

// [PLACEHOLDER] every name, image and result below. Do not publish until replaced with real,
// approved case studies. Types describe the kind of work only; there are no client claims here.
export const WORK = [
  {
    id: "t-a",
    type: "Mobile app · iOS and Android",
    name: "Project name", // [PLACEHOLDER]
    summary: "One-line summary of what was built and what changed for the client.", // [PLACEHOLDER]
  },
  {
    id: "t-b",
    type: "Web Development",
    name: "Project name", // [PLACEHOLDER]
    summary: "One-line summary of the project.", // [PLACEHOLDER]
  },
  {
    id: "t-c",
    type: "Performance Marketing",
    name: "Project name", // [PLACEHOLDER]
    summary: "One-line summary of the campaign.", // [PLACEHOLDER]
  },
  {
    id: "t-d",
    type: "AI Integration",
    name: "Project name", // [PLACEHOLDER]
    summary: "One-line summary of the system and who uses it.", // [PLACEHOLDER]
  },
] as const;

export const CLOSING = {
  title: ["Send us", "the work."],
  lede: "Skip the search for the right agency. Tell us what you need, and the right people start on it.",
};

export const FOOTER = {
  blurb: "One team for your web, apps, marketing and AI work.",
  columns: [
    {
      title: "Services",
      links: [
        { href: "#services", label: "Build" },
        { href: "#services", label: "Grow" },
        { href: "#services", label: "AI" },
      ],
    },
    {
      title: "Company",
      links: [
        { href: "#process", label: "Process" },
        { href: "#work", label: "Work" },
        { href: "#contact", label: "Start a project" },
      ],
    },
  ],
};
