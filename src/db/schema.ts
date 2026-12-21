import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  varchar,
  index,
} from "drizzle-orm/pg-core";

export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  city: text("city").notNull().default("Accra, Ghana"),
  cvFilename: text("cv_filename"),
  cvText: text("cv_text"),
  portfolioUrl: text("portfolio_url"),
  headline: text("headline"),
  skills: jsonb("skills").$type<string[]>().notNull().default([]),
  targetRoles: jsonb("target_roles").$type<string[]>().notNull().default([]),
  workModes: jsonb("work_modes").$type<string[]>().notNull().default([]),
  seniority: text("seniority").notNull().default("Mid-level"),
  salaryGhs: integer("salary_ghs"),
  salaryUsd: integer("salary_usd"),
  noticePeriod: text("notice_period").notNull().default("2 weeks"),
  industries: jsonb("industries").$type<string[]>().notNull().default([]),
  briefDispatched: boolean("brief_dispatched").notNull().default(false),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const jobs = pgTable(
  "jobs",
  {
    id: serial("id").primaryKey(),
    ref: varchar("ref", { length: 16 }).notNull(),
    title: text("title").notNull(),
    company: text("company").notNull(),
    location: text("location").notNull(),
    workMode: text("work_mode").notNull(), // onsite | hybrid | remote | relocation
    employmentType: text("employment_type").notNull(), // Full-time | Contract | Freelance | Internship
    seniority: text("seniority").notNull(),
    salaryMin: integer("salary_min"),
    salaryMax: integer("salary_max"),
    currency: text("currency").notNull().default("GHS"),
    source: text("source").notNull(),
    url: text("url").notNull(),
    postedAt: timestamp("posted_at").notNull().defaultNow(),
    status: text("status").notNull().default("sourced"), // sourced|vetted|applied|reply_due|interview|offer|passed
    matchScore: integer("match_score").notNull().default(0),
    summary: text("summary").notNull(),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    contactedAt: timestamp("contacted_at"),
    dueAt: timestamp("due_at"),
  },
  (t) => [index("jobs_status_idx").on(t.status)]
);

export const actions = pgTable("actions", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id"),
  company: text("company").notNull(),
  kind: text("kind").notNull(), // reply | interview_prep | follow_up | assessment | call | offer_review
  label: text("label").notNull(),
  detail: text("detail"),
  dueAt: timestamp("due_at").notNull(),
  done: boolean("done").notNull().default(false),
  priority: text("priority").notNull().default("normal"), // low | normal | high
});

export const emails = pgTable("emails", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id"),
  company: text("company").notNull(),
  recipient: text("recipient"),
  role: text("role").notNull(),
  tone: text("tone").notNull().default("warm"),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  hook: text("hook").notNull(),
  channel: text("channel").notNull().default("cold email"),
  status: text("status").notNull().default("draft"), // draft | sent | replied
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const agentLog = pgTable("agent_log", {
  id: serial("id").primaryKey(),
  ts: timestamp("ts").notNull().defaultNow(),
  kind: text("kind").notNull(), // scan | match | apply | mail | note | warn
  message: text("message").notNull(),
});
