"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { SectionHead } from "./Metrics";
import { extractSkills, type CProfile } from "@/lib/client";

const ROLES = [
  "Software Engineering",
  "Product Design",
  "Product Management",
  "Data & Analytics",
  "Growth Marketing",
  "Operations",
];
const INDUSTRIES = ["Fintech", "Healthtech", "Marketplaces", "Telco", "NGO / Development", "Agency"];
const SENIORITIES = ["Junior", "Mid-level", "Senior", "Lead", "Head of"];
const NOTICES = ["Immediate", "1 week", "2 weeks", "1 month", "2 months"];

function Field({
  label,
  children,
  span,
}: {
  label: string;
  children: React.ReactNode;
  span?: string;
}) {
  return (
    <label className={`block ${span ?? ""}`}>
      <span className="cap mb-1.5 block">{label}</span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full border border-rule bg-white/50 px-2.5 py-2 font-mono text-[12.5px] text-ink placeholder:text-[#a89f8b] focus:border-ink focus:bg-white";

function Chip({
  on,
  onClick,
  children,
  title,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`border px-2.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.1em] transition-all ${
        on
          ? "border-ink bg-ink text-panel"
          : "border-rule bg-white/40 text-ink70 hover:border-ink hover:bg-white"
      }`}
    >
      {children}
    </button>
  );
}

export default function Intake({
  profile,
  onSave,
  saving,
}: {
  profile: CProfile | null;
  onSave: (patch: Partial<CProfile>) => Promise<void>;
  saving: boolean;
}) {
  const [form, setForm] = useState<Partial<CProfile>>(() => ({
    fullName: profile?.fullName ?? "",
    email: profile?.email ?? "",
    phone: profile?.phone ?? "",
    city: profile?.city ?? "Accra, Ghana",
    portfolioUrl: profile?.portfolioUrl ?? "",
    headline: profile?.headline ?? "",
    seniority: profile?.seniority ?? "Mid-level",
    salaryGhs: profile?.salaryGhs ?? 18000,
    salaryUsd: profile?.salaryUsd ?? 3500,
    noticePeriod: profile?.noticePeriod ?? "2 weeks",
    skills: profile?.skills ?? [],
    targetRoles: profile?.targetRoles ?? [],
    industries: profile?.industries ?? [],
    cvFilename: profile?.cvFilename ?? "",
    cvText: profile?.cvText ?? "",
  }));
  const [drag, setDrag] = useState(false);
  const [parsing, setParsing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof CProfile>(k: K, v: CProfile[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const toggle = (k: "targetRoles" | "industries", v: string) => {
    const cur = (form[k] as string[]) ?? [];
    set(k, (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]) as never);
  };

  async function readFile(file: File) {
    setParsing(true);
    const isText = /\.(txt|md|csv|rtf)$/i.test(file.name);
    let text = form.cvText ?? "";
    if (isText) {
      try {
        text = await file.text();
      } catch {
        /* keep existing */
      }
    }
    const skills = extractSkills(text || file.name);
    setForm((f) => ({
      ...f,
      cvFilename: file.name,
      cvText: text,
      skills: skills.length ? skills : (f.skills ?? []),
    }));
    setTimeout(() => setParsing(false), 550);
  }

  const parsed = extractSkills(form.cvText ?? "");
  const skillPool = Array.from(new Set([...(form.skills ?? []), ...parsed])).slice(0, 20);

  return (
    <section id="intake" className="scroll-mt-24">
      <SectionHead
        n="01"
        title="Candidate intake"
        note="form ad/01 · all fields feed the search"
        right={
          <span className="cap">
            {profile?.cvFilename ? "cv on file" : "no cv yet"}
          </span>
        }
      />

      {/* header band — manifest photo, scrimmed */}
      <div className="relative mb-0 h-[104px] overflow-hidden border border-b-0 border-ink sm:h-[132px]">
        <img
          src="images/manifest.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center opacity-95"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/15" />
        <div className="relative flex h-full flex-col justify-center px-4 sm:px-6">
          <span className="cap mb-1.5 !text-[#b6ae9c]">Confidential · desk copy</span>
          <h3 className="font-display text-[26px] leading-none tracking-[0.05em] text-panel uppercase sm:text-[36px]">
            Upload the CV. Paste the portfolio.
          </h3>
          <p className="mt-1.5 max-w-lg font-mono text-[10.5px] leading-relaxed tracking-[0.03em] text-[#cfc7b6]">
            The desk reads it, extracts your stack, and builds the search from there.
          </p>
        </div>
      </div>

      <div className="sheet grain grid gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        {/* ── left: documents ─────────────────────────────── */}
        <div className="border-b border-rule p-4 sm:p-5 lg:border-r lg:border-b-0">
          <div className="cap mb-3">§ A — Documents</div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              const f = e.dataTransfer.files?.[0];
              if (f) void readFile(f);
            }}
            onClick={() => fileRef.current?.click()}
            className={`relative flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed px-4 py-7 text-center transition-colors ${
              drag ? "border-oxblood bg-[#f3e6e2]" : "border-rule bg-white/35 hover:border-ink hover:bg-white/70"
            }`}
          >
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#8E1B1B" strokeWidth="1.4" aria-hidden>
              <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" />
              <path d="M14 3v5h5" />
              <path d="M12 17v-6M9.5 13.5 12 11l2.5 2.5" />
            </svg>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink">
              {form.cvFilename ? "Replace CV" : "Drop CV here or browse"}
            </span>
            <span className="cap">
              {parsing
                ? "parsing…"
                : form.cvFilename
                  ? `${form.cvFilename} · attached`
                  : "pdf · docx · txt"}
            </span>
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.doc,.docx,.txt,.md,.rtf"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void readFile(f);
              }}
            />
          </div>

          <div className="mt-4">
            <Field label="CV text — paste it so the desk can read the words">
              <textarea
                value={form.cvText ?? ""}
                onChange={(e) => set("cvText", e.target.value as never)}
                rows={6}
                placeholder={"Product Designer, 6 years…\nLedger checkout redesign — cut failed payments 6.1% → 2.4%…"}
                className={`${inputCls} resize-y leading-[1.6]`}
              />
            </Field>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
              <span className="cap">{(form.cvText ?? "").length} chars</span>
              <span className="cap !text-forest">{parsed.length} skills matched</span>
            </div>
          </div>

          <div className="mt-4">
            <Field label="Portfolio link">
              <input
                value={form.portfolioUrl ?? ""}
                onChange={(e) => set("portfolioUrl", e.target.value as never)}
                placeholder="https://github.com/ama-gh  ·  behance.net/…"
                className={inputCls}
              />
            </Field>
          </div>

          <div className="mt-4 border border-rule bg-white/45 p-3">
            <div className="cap mb-2">Extracted stack</div>
            {skillPool.length ? (
              <div className="flex flex-wrap gap-1.5">
                {skillPool.map((s) => {
                  const on = (form.skills ?? []).includes(s);
                  return (
                    <Chip
                      key={s}
                      on={on}
                      onClick={() => toggle("skills" as never, s)}
                    >
                      {on ? "✓ " : ""}
                      {s}
                    </Chip>
                  );
                })}
              </div>
            ) : (
              <p className="font-mono text-[11px] leading-relaxed text-khaki">
                Nothing parsed yet. Paste your CV text above and the desk will pull the stack out of it.
              </p>
            )}
          </div>
        </div>

        {/* ── right: the person ───────────────────────────── */}
        <div className="p-4 sm:p-5">
          <div className="cap mb-3">§ B — Applicant record</div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Full name">
              <input
                value={form.fullName ?? ""}
                onChange={(e) => set("fullName", e.target.value as never)}
                className={inputCls}
              />
            </Field>
            <Field label="Email">
              <input
                value={form.email ?? ""}
                onChange={(e) => set("email", e.target.value as never)}
                className={inputCls}
              />
            </Field>
            <Field label="Phone">
              <input
                value={form.phone ?? ""}
                onChange={(e) => set("phone", e.target.value as never)}
                placeholder="+233 …"
                className={inputCls}
              />
            </Field>
            <Field label="Based in">
              <input
                value={form.city ?? ""}
                onChange={(e) => set("city", e.target.value as never)}
                className={inputCls}
              />
            </Field>
          </div>

          <div className="mt-4">
            <div className="cap mb-2">Target roles — pick all that apply</div>
            <div className="flex flex-wrap gap-1.5">
              {ROLES.map((r) => (
                <Chip
                  key={r}
                  on={(form.targetRoles ?? []).includes(r)}
                  onClick={() => toggle("targetRoles", r)}
                >
                  {r}
                </Chip>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <div className="cap mb-2">Industries</div>
            <div className="flex flex-wrap gap-1.5">
              {INDUSTRIES.map((r) => (
                <Chip
                  key={r}
                  on={(form.industries ?? []).includes(r)}
                  onClick={() => toggle("industries", r)}
                >
                  {r}
                </Chip>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <div className="cap mb-1.5">Seniority</div>
              <div className="flex flex-wrap gap-1.5">
                {SENIORITIES.map((s) => (
                  <Chip
                    key={s}
                    on={form.seniority === s}
                    onClick={() => set("seniority", s as never)}
                  >
                    {s}
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <div className="cap mb-1.5">Notice period</div>
              <div className="flex flex-wrap gap-1.5">
                {NOTICES.map((s) => (
                  <Chip
                    key={s}
                    on={form.noticePeriod === s}
                    onClick={() => set("noticePeriod", s as never)}
                  >
                    {s}
                  </Chip>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="Salary floor · GHS / month">
              <input
                type="number"
                value={form.salaryGhs ?? ""}
                onChange={(e) => set("salaryGhs", Number(e.target.value) as never)}
                className={inputCls}
              />
            </Field>
            <Field label="Salary floor · USD / month (remote)">
              <input
                type="number"
                value={form.salaryUsd ?? ""}
                onChange={(e) => set("salaryUsd", Number(e.target.value) as never)}
                className={inputCls}
              />
            </Field>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-rule pt-4">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => void onSave(form)}
              disabled={saving}
              className="border border-ink bg-ink px-5 py-2.5 font-display text-[17px] tracking-[0.14em] text-panel uppercase transition-colors hover:bg-oxblood disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save intake record"}
            </motion.button>
            <span className="cap max-w-[16rem] leading-[1.6]">
              Feeds §02 — the brief is built from this.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
