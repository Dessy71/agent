export interface CProfile {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  city: string;
  cvFilename: string | null;
  cvText: string | null;
  portfolioUrl: string | null;
  headline: string | null;
  skills: string[];
  targetRoles: string[];
  workModes: string[];
  seniority: string;
  salaryGhs: number | null;
  salaryUsd: number | null;
  noticePeriod: string;
  industries: string[];
  briefDispatched: boolean;
  updatedAt: string;
}

export interface CJob {
  id: number;
  ref: string;
  title: string;
  company: string;
  location: string;
  workMode: string;
  employmentType: string;
  seniority: string;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: string;
  source: string;
  url: string;
  postedAt: string;
  status: string;
  matchScore: number;
  summary: string;
  tags: string[];
  contactedAt: string | null;
  dueAt: string | null;
}

export interface CAction {
  id: number;
  jobId: number | null;
  company: string;
  kind: string;
  label: string;
  detail: string | null;
  dueAt: string;
  done: boolean;
  priority: string;
}

export interface CEmail {
  id: number;
  jobId: number | null;
  company: string;
  recipient: string | null;
  role: string;
  tone: string;
  subject: string;
  body: string;
  hook: string;
  channel: string;
  status: string;
  createdAt: string;
}

export interface CLog {
  id: number;
  ts: string;
  kind: string;
  message: string;
}

export interface CMetrics {
  appliedToday: number;
  appliedWeek: number;
  replies: number;
  contacted: number;
  replyRate: number;
  openDue: number;
  overdue: number;
  sourced: number;
  total: number;
  modeSplit: Array<{ mode: string; c: number }>;
  statusSplit: Array<{ status: string; c: number }>;
  sourceSplit: Array<{ source: string; c: number }>;
}

export const WORK_MODE_META = [
  { key: "onsite", label: "On-site", hint: "Accra / Tema desk" },
  { key: "hybrid", label: "Hybrid", hint: "2–3 days in office" },
  { key: "remote", label: "Remote", hint: "Ghana-based, paid abroad" },
  { key: "relocation", label: "Relocation", hint: "Sponsored move" },
] as const;

export const SKILL_DICT = [
  "React", "TypeScript", "JavaScript", "Next.js", "Node", "Go", "Python",
  "SQL", "Postgres", "GraphQL", "AWS", "Docker", "Figma", "Sketch",
  "Design systems", "Prototyping", "User research", "Usability testing",
  "Product strategy", "Roadmapping", "A/B testing", "Lifecycle marketing",
  "SEO", "Content strategy", "Analytics", "dbt", "Tableau", "Excel",
  "Stakeholder management", "Agile", "Scrum", "Jira", "Git", "REST APIs",
  "Tailwind", "Vue", "Ruby", "Java", "Kotlin", "Swift", "Flutter",
  "Brand identity", "Typography", "Illustration", "Motion design",
  "Copywriting", "CRM", "HubSpot", "Salesforce", "Operations", "Logistics",
  "Supply chain", "Recruitment", "Customer success", "Technical writing",
];

export function extractSkills(text: string): string[] {
  const lower = text.toLowerCase();
  const found = SKILL_DICT.filter((s) => lower.includes(s.toLowerCase()));
  return Array.from(new Set(found)).slice(0, 14);
}

export function salaryLabel(j: CJob): string {
  const fmt = (n: number) =>
    n >= 1000 ? `${Math.round(n / 100) / 10}k` : String(n);
  if (j.salaryMin && j.salaryMax)
    return `${j.currency} ${fmt(j.salaryMin)}–${fmt(j.salaryMax)}`;
  if (j.salaryMin) return `${j.currency} ${fmt(j.salaryMin)}+`;
  return "Not disclosed";
}
