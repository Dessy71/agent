"use client";

import { motion } from "framer-motion";
import { SectionHead } from "./Metrics";
import { salaryLabel, WORK_MODE_META, type CJob } from "@/lib/client";

const COLUMNS: { key: string; label: string; color: string }[] = [
  { key: "sourced", label: "Sourced", color: "#8A8272" },
  { key: "vetted", label: "Vetted", color: "#C98A2E" },
  { key: "applied", label: "Applied", color: "#1E4D33" },
  { key: "reply_due", label: "Reply due", color: "#8E1B1B" },
  { key: "interview", label: "Interview", color: "#1E4D33" },
  { key: "offer", label: "Offer", color: "#1E4D33" },
  { key: "passed", label: "Passed", color: "#b0a894" },
];

const ALL = COLUMNS.map((c) => c.key);

const MODE_SHORT: Record<string, string> = {
  onsite: "On-site",
  hybrid: "Hybrid",
  remote: "Remote",
  relocation: "Relocation",
};

function Card({
  j,
  onMove,
  i,
}: {
  j: CJob;
  onMove: (id: number, status: string) => void;
  i: number;
}) {
  const mode = WORK_MODE_META.find((m) => m.key === j.workMode);
  const accent =
    j.workMode === "remote"
      ? "#1E4D33"
      : j.workMode === "relocation"
        ? "#C98A2E"
        : "#161410";

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(i * 0.03, 0.24), duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="group border border-ink bg-panel p-3 shadow-[2px_2px_0_0_rgba(22,20,16,0.12)] transition-shadow hover:shadow-[3px_3px_0_0_rgba(142,27,27,0.45)]"
    >
      <div className="mb-1.5 flex items-start justify-between gap-2">
        <span className="font-mono text-[9.5px] font-bold tracking-[0.1em] text-khaki">
          {j.ref}
        </span>
        <span
          className="font-mono text-[11px] font-bold"
          style={{ color: j.matchScore >= 85 ? "#1E4D33" : j.matchScore >= 75 ? "#C98A2E" : "#8A8272" }}
        >
          {j.matchScore}%
        </span>
      </div>

      <h4 className="font-sans text-[14.5px] leading-[1.25] font-semibold">{j.title}</h4>
      <p className="mt-0.5 text-[13px] text-ink70">{j.company}</p>

      <div className="mt-2 flex flex-wrap gap-1">
        <span
          className="border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em]"
          style={{ borderColor: accent, color: accent }}
        >
          {MODE_SHORT[j.workMode] ?? j.workMode}
        </span>
        <span className="border border-rule px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-ink70">
          {j.employmentType}
        </span>
      </div>

      <p className="mt-2 line-clamp-3 text-[11.5px] leading-[1.55] text-ink70">{j.summary}</p>

      <div className="mt-2.5 space-y-0.5 border-t border-dashed border-[#d8d1bf] pt-2">
        <div className="flex justify-between gap-2 font-mono text-[10px]">
          <span className="text-khaki">LOC</span>
          <span className="truncate text-right">{j.location}</span>
        </div>
        <div className="flex justify-between gap-2 font-mono text-[10px]">
          <span className="text-khaki">PAY</span>
          <span className="text-right font-bold">{salaryLabel(j)}</span>
        </div>
        <div className="flex justify-between gap-2 font-mono text-[10px]">
          <span className="text-khaki">VIA</span>
          <span className="truncate text-right text-ink70">{j.source}</span>
        </div>
      </div>

      <div className="mt-2.5 flex items-center gap-1.5">
        <select
          value={j.status}
          onChange={(e) => onMove(j.id, e.target.value)}
          aria-label={`Move ${j.ref} to stage`}
          className="min-w-0 flex-1 border border-rule bg-white/60 px-1.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-ink hover:border-ink focus:border-ink"
        >
          {ALL.map((s) => (
            <option key={s} value={s}>
              {COLUMNS.find((c) => c.key === s)?.label}
            </option>
          ))}
        </select>
        <a
          href={j.url}
          target="_blank"
          rel="noreferrer noopener"
          title="Open posting"
          className="flex h-[30px] w-[30px] shrink-0 items-center justify-center border border-rule bg-white/60 text-ink70 transition-colors hover:border-ink hover:bg-ink hover:text-panel"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
        </a>
      </div>
      <span className="sr-only">{mode?.label}</span>
    </motion.article>
  );
}

export default function Pipeline({
  jobs,
  onMove,
}: {
  jobs: CJob[];
  onMove: (id: number, status: string) => void;
}) {
  return (
    <section id="pipeline" className="scroll-mt-24">
      <SectionHead
        n="03"
        title="Pipeline"
        note={`${jobs.length} roles · drag-free — use the stage control`}
        right={<span className="cap hidden sm:inline">scroll →</span>}
      />

      <div className="thin-scroll -mx-1 overflow-x-auto px-1 pb-3">
        <div className="flex min-w-max gap-3">
          {COLUMNS.map((col) => {
            const list = jobs.filter((j) => j.status === col.key);
            return (
              <div key={col.key} className="flex w-[268px] shrink-0 flex-col">
                <div
                  className="sticky top-0 z-10 mb-2 flex items-center justify-between border border-ink px-2.5 py-1.5"
                  style={{ background: col.color, borderColor: "#161410" }}
                >
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-panel">
                    {col.label}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-panel/80">
                    {String(list.length).padStart(2, "0")}
                  </span>
                </div>

                <div className="flex flex-col gap-2.5">
                  {list.map((j, i) => (
                    <Card key={j.id} j={j} i={i} onMove={onMove} />
                  ))}
                  {list.length === 0 && (
                    <div className="flex h-[104px] items-center justify-center border border-dashed border-rule bg-white/30">
                      <span className="cap">empty</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
