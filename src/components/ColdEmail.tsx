"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { SectionHead } from "./Metrics";
import { TONES, type Tone } from "@/lib/email";
import type { CEmail, CJob } from "@/lib/client";

/**
 * Character-stream reveal. The stream is driven by an interval (an external
 * clock), never by a synchronous setState in the effect body, and reduced
 * motion is honoured by reading straight from `text` instead of resetting.
 */
function TypedText({ text }: { text: string }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(
      () => setN((v) => (v >= text.length ? v : v + 3)),
      14
    );
    return () => clearInterval(id);
  }, [text, reduce]);

  const shown = reduce ? text : text.slice(0, n);
  const done = shown.length >= text.length;

  return (
    <>
      {shown}
      {!done && (
        <span className="ml-0.5 inline-block h-[15px] w-[7px] translate-y-[2px] bg-oxblood" />
      )}
    </>
  );
}

export default function ColdEmail({
  emails,
  jobs,
  profileName,
  portfolio,
  onGenerate,
  onStatus,
  generating,
}: {
  emails: CEmail[];
  jobs: CJob[];
  profileName: string;
  portfolio: string;
  onGenerate: (payload: { company: string; role: string; tone: Tone; jobId?: number }) => Promise<void>;
  onStatus: (id: number, status: string) => Promise<void>;
  generating: boolean;
}) {
  const companies = useMemo(() => {
    const seen = new Map<string, CJob>();
    jobs.forEach((j) => {
      if (!seen.has(j.company)) seen.set(j.company, j);
    });
    return Array.from(seen.values());
  }, [jobs]);

  const [company, setCompany] = useState(companies[0]?.company ?? "");
  const [tone, setTone] = useState<Tone>("warm");
  const [role, setRole] = useState(companies[0]?.title ?? "");
  const [copied, setCopied] = useState(false);

  // Server returns newest-first; always show the freshest draft.
  const draft: CEmail | null = emails[0] ?? null;

  const job = companies.find((c) => c.company === company);

  function pick(c: CJob) {
    setCompany(c.company);
    setRole(c.title);
  }

  async function generate() {
    await onGenerate({ company, role, tone, jobId: job?.id });
  }

  return (
    <section id="studio" className="scroll-mt-24">
      <SectionHead
        n="05"
        title="Cold email studio"
        note="one hook · one proof · one ask"
        right={<span className="cap hidden sm:inline">{draft?.channel ?? "cold email"}</span>}
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
        {/* ── controls ─────────────────────────────────── */}
        <div className="sheet grain p-4 sm:p-5">
          <div className="cap mb-2.5">§ A — Pick the brand</div>
          <div className="thin-scroll -mx-1 flex flex-wrap gap-1.5 px-1">
            {companies.map((c) => {
              const on = c.company === company;
              return (
                <button
                  key={c.company}
                  onClick={() => pick(c)}
                  className={`border px-2.5 py-1.5 font-mono text-[10.5px] tracking-[0.06em] transition-all ${
                    on
                      ? "border-ink bg-ink text-panel"
                      : "border-rule bg-white/45 text-ink70 hover:border-ink hover:bg-white"
                  }`}
                >
                  {c.company}
                </button>
              );
            })}
          </div>

          <div className="mt-5">
            <div className="cap mb-2.5">§ B — Tone dial</div>
            <div className="space-y-1.5">
              {TONES.map((t) => {
                const on = t.key === tone;
                return (
                  <button
                    key={t.key}
                    onClick={() => setTone(t.key)}
                    className={`flex w-full items-start gap-3 border px-3 py-2.5 text-left transition-all ${
                      on
                        ? "border-ink bg-white shadow-[3px_3px_0_0_#8E1B1B]"
                        : "border-rule bg-white/40 hover:border-ink"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                        on ? "border-oxblood" : "border-rule"
                      }`}
                    >
                      {on && <span className="h-1.5 w-1.5 rounded-full bg-oxblood" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-mono text-[11px] font-bold uppercase tracking-[0.12em]">
                        {t.label}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] leading-snug text-ink70">
                        {t.note}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5">
            <label className="cap mb-1.5 block">§ C — The role you’re writing about</label>
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full border border-rule bg-white/50 px-2.5 py-2 font-mono text-[12.5px] focus:border-ink focus:bg-white"
            />
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => void generate()}
            disabled={generating || !company}
            className="mt-4 w-full border border-ink bg-ink px-4 py-3.5 font-display text-[22px] tracking-[0.14em] text-panel uppercase transition-colors hover:bg-oxblood disabled:opacity-50"
          >
            {generating ? "Writing…" : "Write the draft"}
          </motion.button>

          <div className="mt-4 border border-rule bg-white/50 p-3">
            <div className="cap mb-1.5">Rules the desk follows</div>
            <ul className="space-y-1.5 font-mono text-[10.5px] leading-[1.6] text-ink70">
              <li>— No “Dear Sir/Madam”, no “I hope this email finds you well”.</li>
              <li>— One verifiable fact about {company || "the brand"} in the first two lines.</li>
              <li>— One number from your work. Never a list of skills.</li>
              <li>— One ask: fifteen minutes. Never “let’s connect”.</li>
              <li>— Signed {profileName.split(" ")[0] || "you"}{portfolio ? `, portfolio inline` : ""}.</li>
            </ul>
          </div>
        </div>

        {/* ── the draft ────────────────────────────────── */}
        <div className="sheet grain flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-ink bg-ink px-4 py-2 text-panel">
            <span className="cap !text-[#b6ae9c]">Draft · {draft?.company ?? company}</span>
            <span className="flex items-center gap-2">
              <span
                className={`px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.12em] ${
                  draft?.status === "sent"
                    ? "bg-forest text-panel"
                    : draft?.status === "replied"
                      ? "bg-forest text-panel"
                      : "bg-amber text-ink"
                }`}
              >
                {draft?.status ?? "draft"}
              </span>
            </span>
          </div>

          {draft ? (
            <>
              <div className="border-b border-rule px-4 py-3 sm:px-6">
                <div className="mb-1 flex items-center gap-3">
                  <span className="cap">Subject</span>
                  <span className="cap !text-khaki">to {draft.recipient ?? "hiring team"}</span>
                </div>
                <p className="font-sans text-[17px] leading-snug font-semibold sm:text-[20px]">
                  {draft.subject}
                </p>
              </div>

              <div className="thin-scroll flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
                <p className="whitespace-pre-wrap font-sans text-[14px] leading-[1.78] text-ink sm:text-[14.5px]">
                  <TypedText key={draft.id} text={draft.body} />
                </p>
              </div>

              <div className="border-t border-ink bg-[#f0e6d4] px-4 py-3.5 sm:px-6">
                <div className="mb-1.5 flex items-center gap-2">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#8E1B1B" strokeWidth="1.8" aria-hidden>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 8v5M12 16h.01" />
                  </svg>
                  <span className="cap !text-oxblood">Why this resonates</span>
                </div>
                <p className="text-[12.5px] leading-[1.65] text-ink70">{draft.hook}</p>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-rule px-4 py-3 sm:px-6">
                <button
                  onClick={() => void onStatus(draft.id, "sent")}
                  disabled={draft.status !== "draft"}
                  className="border border-forest bg-forest px-4 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-panel transition-opacity hover:opacity-85 disabled:opacity-35"
                >
                  {draft.status === "draft" ? "Mark as sent" : "Sent"}
                </button>
                <button
                  onClick={() => {
                    void navigator.clipboard?.writeText(
                      `Subject: ${draft.subject}\n\n${draft.body}`
                    );
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1600);
                  }}
                  className="border border-ink bg-white/60 px-4 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] transition-colors hover:bg-ink hover:text-panel"
                >
                  {copied ? "Copied ✓" : "Copy"}
                </button>
                <button
                  onClick={() => void generate()}
                  className="border border-rule bg-white/40 px-4 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink70 transition-colors hover:border-ink hover:text-ink"
                >
                  Rewrite · {TONES.find((t) => t.key === tone)?.label}
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-16 text-center">
              <p className="font-display text-[26px] tracking-[0.08em] uppercase">No draft yet</p>
              <p className="max-w-xs text-[13px] leading-relaxed text-ink70">
                Pick a brand and a tone. The desk writes a real email — not a template with a
                name swapped in.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
