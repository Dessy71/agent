import type { InferSelectModel } from "drizzle-orm";
import { jobs, actions, emails, agentLog, profiles } from "@/db/schema";

export type Job = InferSelectModel<typeof jobs>;
export type Action = InferSelectModel<typeof actions>;
export type Email = InferSelectModel<typeof emails>;
export type LogLine = InferSelectModel<typeof agentLog>;
export type Profile = InferSelectModel<typeof profiles>;

export const WORK_MODES = [
  { key: "onsite", label: "On-site", hint: "Accra / Tema office" },
  { key: "hybrid", label: "Hybrid", hint: "2–3 days on-site" },
  { key: "remote", label: "Remote", hint: "Work from Ghana" },
  { key: "relocation", label: "Relocation", hint: "Sponsored move" },
] as const;

export const ROLE_FAMILIES = [
  "Software Engineering",
  "Product Design",
  "Product Management",
  "Data & Analytics",
  "Growth Marketing",
  "Operations",
] as const;

export const SEED_JOBS: Array<Omit<Job, "id" | "postedAt" | "contactedAt" | "dueAt">> = [
  {
    ref: "GH-4417",
    title: "Senior Frontend Engineer",
    company: "Hubtel",
    location: "Accra, Ghana",
    workMode: "hybrid",
    employmentType: "Full-time",
    seniority: "Senior",
    salaryMin: 18000,
    salaryMax: 26000,
    currency: "GHS",
    source: "Company careers page",
    url: "https://hubtel.com/careers",
    status: "interview",
    matchScore: 94,
    summary:
      "Own the checkout surface for Ghana's largest payment aggregator. React + TypeScript, 3-day hybrid from the Airport Residential office.",
    tags: ["React", "TypeScript", "Payments"],
  },
  {
    ref: "GH-4402",
    title: "Product Designer",
    company: "mPharma",
    location: "Accra, Ghana",
    workMode: "onsite",
    employmentType: "Full-time",
    seniority: "Mid-level",
    salaryMin: 14000,
    salaryMax: 20000,
    currency: "GHS",
    source: "LinkedIn",
    url: "https://mpharma.com/careers",
    status: "reply_due",
    matchScore: 91,
    summary:
      "Design the pharmacy stock app used by 500+ clinics across 9 countries. Heavy field-research component, weekly clinic visits.",
    tags: ["Figma", "Design systems", "Healthtech"],
  },
  {
    ref: "GH-4390",
    title: "Backend Engineer, Agent Network",
    company: "Wave Mobile Money",
    location: "Remote (GMT±2)",
    workMode: "remote",
    employmentType: "Full-time",
    seniority: "Senior",
    salaryMin: 4200,
    salaryMax: 6500,
    currency: "USD",
    source: "Wellfound",
    url: "https://wave.com/careers",
    status: "applied",
    matchScore: 89,
    summary:
      "Scale the agent ledger that moves cash for 200k+ merchants. Go, Postgres, event sourcing. Fully distributed team, Ghana-friendly hours.",
    tags: ["Go", "Postgres", "Fintech"],
  },
  {
    ref: "GH-4388",
    title: "Growth Marketing Lead",
    company: "Paystack Ghana",
    location: "Accra, Ghana",
    workMode: "hybrid",
    employmentType: "Full-time",
    seniority: "Lead",
    salaryMin: 20000,
    salaryMax: 30000,
    currency: "GHS",
    source: "Referral — Kwame A.",
    url: "https://paystack.com/jobs",
    status: "vetted",
    matchScore: 86,
    summary:
      "Own merchant acquisition across Ghana: lifecycle, partner co-marketing, and the merchant education series.",
    tags: ["Lifecycle", "B2B", "Fintech"],
  },
  {
    ref: "GH-4371",
    title: "Data Analyst, Commercial",
    company: "Jumia Ghana",
    location: "Accra, Ghana",
    workMode: "onsite",
    employmentType: "Full-time",
    seniority: "Mid-level",
    salaryMin: 12000,
    salaryMax: 17000,
    currency: "GHS",
    source: "Jobberman",
    url: "https://careers.jumia.com",
    status: "sourced",
    matchScore: 78,
    summary:
      "Category performance reporting for the Ghana marketplace. SQL, dbt, and a lot of stakeholder translation.",
    tags: ["SQL", "dbt", "E-commerce"],
  },
  {
    ref: "GH-4365",
    title: "Engineering Manager, Payments",
    company: "Paystack Ghana",
    location: "Remote (Africa)",
    workMode: "remote",
    employmentType: "Full-time",
    seniority: "Lead",
    salaryMin: 7000,
    salaryMax: 9500,
    currency: "USD",
    source: "Company careers page",
    url: "https://paystack.com/jobs",
    status: "sourced",
    matchScore: 82,
    summary:
      "Lead a squad of six across settlement and reconciliation. Africa-distributed, quarterly meetups in Lagos.",
    tags: ["Leadership", "Payments", "Distributed"],
  },
  {
    ref: "GH-4352",
    title: "UX Researcher",
    company: "GiveDirectly",
    location: "Remote (Sub-Saharan Africa)",
    workMode: "remote",
    employmentType: "Contract",
    seniority: "Mid-level",
    salaryMin: 3200,
    salaryMax: 4400,
    currency: "USD",
    source: "ReliefWeb",
    url: "https://givedirectly.org/careers",
    status: "applied",
    matchScore: 84,
    summary:
      "Six-month field study on cash-transfer UX in northern Ghana. Mixed methods, Twi and Dagbani fieldwork.",
    tags: ["Research", "Field work", "NGO"],
  },
  {
    ref: "GH-4344",
    title: "Frontend Engineer",
    company: "Andela",
    location: "Remote (Global)",
    workMode: "remote",
    employmentType: "Contract",
    seniority: "Mid-level",
    salaryMin: 3800,
    salaryMax: 5200,
    currency: "USD",
    source: "Turing",
    url: "https://andela.com/careers",
    status: "vetted",
    matchScore: 80,
    summary:
      "Embedded with a US Series-B client on a React design-system rebuild. 40hr/week, US overlap 14:00–18:00 GMT.",
    tags: ["React", "Design systems", "Contract"],
  },
  {
    ref: "GH-4339",
    title: "Operations Manager",
    company: "mPharma",
    location: "Tema, Ghana",
    workMode: "onsite",
    employmentType: "Full-time",
    seniority: "Senior",
    salaryMin: 15000,
    salaryMax: 21000,
    currency: "GHS",
    source: "LinkedIn",
    url: "https://mpharma.com/careers",
    status: "sourced",
    matchScore: 71,
    summary:
      "Run the Tema central-fill facility: QA, cold chain, and a team of 40.",
    tags: ["Operations", "Supply chain", "Healthtech"],
  },
  {
    ref: "GH-4330",
    title: "Senior Product Manager, Wallet",
    company: "Wave Mobile Money",
    location: "Remote (EU/Africa)",
    workMode: "relocation",
    employmentType: "Full-time",
    seniority: "Senior",
    salaryMin: 6000,
    salaryMax: 8500,
    currency: "USD",
    source: "Otta",
    url: "https://wave.com/careers",
    status: "sourced",
    matchScore: 77,
    summary:
      "Own the consumer wallet roadmap. Optional relocation to Dakar or Paris, relocation package included.",
    tags: ["Product", "Fintech", "Relocation"],
  },
  {
    ref: "GH-4322",
    title: "Brand Designer",
    company: "Basiq Digital",
    location: "Accra, Ghana",
    workMode: "hybrid",
    employmentType: "Full-time",
    seniority: "Mid-level",
    salaryMin: 11000,
    salaryMax: 16000,
    currency: "GHS",
    source: "Instagram DM",
    url: "https://basiqdigital.com",
    status: "passed",
    matchScore: 64,
    summary:
      "Agency-side brand work for banking and telco clients. Fast cycles, lots of pitch decks.",
    tags: ["Brand", "Agency", "Illustrator"],
  },
  {
    ref: "GH-4311",
    title: "Software Engineer I",
    company: "Sankofa Fintech",
    location: "Accra, Ghana",
    workMode: "onsite",
    employmentType: "Full-time",
    seniority: "Junior",
    salaryMin: 8000,
    salaryMax: 12000,
    currency: "GHS",
    source: "Jobberman",
    url: "https://sankofa.gh/careers",
    status: "offer",
    matchScore: 73,
    summary:
      "Junior seat on the lending platform team. Structured 90-day ramp with a dedicated mentor.",
    tags: ["Node", "React", "Junior"],
  },
];

export const SEED_ACTIONS: Array<Omit<Action, "id">> = [
  {
    jobId: 1,
    company: "Hubtel",
    kind: "interview_prep",
    label: "Interview — Frontend panel, 45 min",
    detail: "Thu 10:00 GMT · Google Meet · Panel: Adjoa (Eng Lead), Kofi (PM). Prep: React suspense, Ghana cedis checkout edge cases.",
    dueAt: isoFromNow(1, 10, 0),
    done: false,
    priority: "high",
  },
  {
    jobId: 2,
    company: "mPharma",
    kind: "reply",
    label: "Reply to recruiter — Ada Mensah",
    detail: "She asked about your notice period and whether you can start field research in Kumasi. No reply in 2 days.",
    dueAt: isoFromNow(-2, 9, 0),
    done: false,
    priority: "high",
  },
  {
    jobId: 4,
    company: "Paystack Ghana",
    kind: "follow_up",
    label: "Follow up on application — 5 days silent",
    detail: "Nudge Kwame A. for an internal referral nudge before the posting closes Friday.",
    dueAt: isoFromNow(0, 15, 30),
    done: false,
    priority: "normal",
  },
  {
    jobId: 7,
    company: "GiveDirectly",
    kind: "assessment",
    label: "Take-home due — research protocol",
    detail: "Draft a 2-page discussion guide for a cash-transfer UX study. 48h window closes.",
    dueAt: isoFromNow(-1, 17, 0),
    done: false,
    priority: "high",
  },
  {
    jobId: 3,
    company: "Wave Mobile Money",
    kind: "reply",
    label: "Confirm availability for tech screen",
    detail: "Recruiter offered two slots: Tue 09:00 or Wed 16:00 GMT.",
    dueAt: isoFromNow(2, 12, 0),
    done: false,
    priority: "normal",
  },
  {
    jobId: 12,
    company: "Sankofa Fintech",
    kind: "offer_review",
    label: "Review offer — 2 offers expire soon",
    detail: "GHS 11,500/mo, 3% pension match, 15-day notice. Counter before Sunday.",
    dueAt: isoFromNow(3, 18, 0),
    done: false,
    priority: "normal",
  },
  {
    jobId: 5,
    company: "Jumia Ghana",
    kind: "call",
    label: "Intro call — 20 min with Talent",
    detail: "Scheduled. Ask about the hybrid policy and the Q3 reorg.",
    dueAt: isoFromNow(4, 11, 0),
    done: true,
    priority: "low",
  },
];

export const SEED_EMAILS: Array<Omit<Email, "id" | "createdAt">> = [
  {
    jobId: 4,
    company: "Paystack Ghana",
    recipient: "Kwame Asante — Head of Growth",
    role: "Growth Marketing Lead",
    tone: "story",
    subject: "The merchant education series I'd run in Accra first",
    body: `Kwame,

I read your piece on why Ghanaian merchants churn in the first 30 days — the part about someone signing up, taking one payment, then never opening the dashboard again is exactly what I kept seeing while running lifecycle for a Lagos marketplace.

We fixed it with a three-part education series, not a discount: a 90-second video per feature, sent at the moment the merchant had just hit that feature for the first time. Activation moved from 31% to 54% in eleven weeks.

I'd bring the same instinct to Paystack Ghana. Specifically, I think the merchant education series should be shot in Twi and Ga before it's shot in English, and it should live inside the dashboard, not in an email.

I've attached my CV and two pieces of work. Fifteen minutes this week?

— Ama`,
    hook: "You wrote publicly about 30-day merchant churn — the draft answers that exact claim instead of reciting a CV.",
    channel: "cold email",
    status: "draft",
  },
  {
    jobId: 2,
    company: "mPharma",
    recipient: "Ada Mensah — Talent Partner",
    role: "Product Designer",
    tone: "warm",
    subject: "Re: Product Designer — a question about the Kumasi fieldwork",
    body: `Ada,

Thanks for the fast turnaround. Two answers you asked for: my notice period is two weeks (I'd want to hand over cleanly, not vanish mid-sprint), and yes — I can be in Kumasi for field research from the second week of March.

The honest reason I applied: I spent three weeks last year sitting in a Chemist in Abossey Zey trying to understand why stock counts never matched. Your design problem isn't the app, it's that the app is asking a tired person to do paperwork at 9pm. I'd like to work on that.

CV attached. Happy to walk through the case study live if it's useful.

— Ama`,
    hook: "Answers her two open questions in the first two lines, then pivots to a specific field observation.",
    channel: "reply",
    status: "draft",
  },
];

function isoFromNow(days: number, h: number, m: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(h, m, 0, 0);
  return d;
}

export const SEED_LOG: Array<Omit<LogLine, "id" | "ts">> = [
  { kind: "scan", message: "Indexed 1,284 postings across 11 Ghana + remote boards" },
  { kind: "match", message: "GH-4417 Hubtel · 94% match · hybrid Accra" },
  { kind: "apply", message: "GH-4390 Wave Mobile Money · application submitted" },
  { kind: "mail", message: "Draft ready · Paystack Ghana · story-led" },
  { kind: "warn", message: "GH-4311 offer expires in 3 days — action required" },
  { kind: "note", message: "Portfolio digest refreshed from github.com/ama-gh" },
];

export const DEFAULT_PROFILE = {
  fullName: "Ama Serwaa Boateng",
  email: "ama.boateng@gmail.com",
  phone: "+233 24 118 0472",
  city: "Accra, Ghana",
  cvFilename: "",
  cvText: "",
  portfolioUrl: "",
  headline: "Product Designer & Frontend Engineer",
  skills: ["React", "TypeScript", "Figma", "Design systems", "SQL"],
  targetRoles: ["Product Design", "Software Engineering"],
  workModes: ["hybrid", "remote"],
  seniority: "Mid-level",
  salaryGhs: 18000,
  salaryUsd: 3500,
  noticePeriod: "2 weeks",
  industries: ["Fintech", "Healthtech", "Marketplaces"],
  briefDispatched: false,
};
