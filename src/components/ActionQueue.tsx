"use client";

import { AnimatePresence, motion } from "framer-motion";
import { SectionHead } from "./Metrics";
import type { CAction } from "@/lib/client";

const KIND_TAG: Record<string, string> = {
  reply: "REPLY",
  interview_prep: "INTERVIEW",
  follow_up: "FOLLOW-UP",
  assessment: "ASSESSMENT",
  call: "CALL",
  offer_review: "OFFER",
};

const KIND_ICON: Record<string, string> = {
  reply: "M4 6h16v12H4zM4 7l8 6 8-6",
  interview_prep: "M12 3v18M3 12h18",
  follow_up: "M4 12a8 8 0 1 0 3-6.2M4 4v5h5",
  assessment: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h4",
  call: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z",
  offer_review: "M4 5h16v14H4zM8 9h8M8 13h8M8 17h4",
};

type Bucket = { key: string; label: string; items: CAction[] };

function fmt(d: Date) {
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
}
function dayLabel(d: Date, now: Date) {
  const a = new Date(d).setHours(0, 0, 0, 0);
  const b = new Date(now).setHours(0, 0, 0, 0);
  const diff = Math.round((a - b) / 86400000);
  if (diff === -1) return "Yesterday";
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff < 0) return `${Math.abs(diff)} days late`;
  if (diff <= 6) return d.toLocaleDateString("en-GB", { weekday: "long" });
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

export default function ActionQueue({
  actions,
  onToggle,
}: {
  actions: CAction[];
  onToggle: (id: number, done: boolean) => void;
}) {
  const now = new Date();
  const open = actions.filter((a) => !a.done);
  const done = actions.filter((a) => a.done);

  const overdue = open.filter((a) => new Date(a.dueAt) < now);
  const today = open.filter((a) => {
    const d = new Date(a.dueAt);
    return d >= now && d.toDateString() === now.toDateString();
  });
  const week = open.filter((a) => {
    const d = new Date(a.dueAt);
    return d > now && d.toDateString() !== now.toDateString() && d.getTime() < now.getTime() + 7 * 86400000;
  });
  const later = open.filter((a) => new Date(a.dueAt).getTime() >= now.getTime() + 7 * 86400000);

  const buckets: Bucket[] = [
    { key: "overdue", label: "Overdue — act now", items: overdue },
    { key: "today", label: "Due today", items: today },
    { key: "week", label: "Next 7 days", items: week },
    { key: "later", label: "Scheduled", items: later },
    { key: "done", label: "Cleared", items: done },
  ];

  const active = buckets.filter((b) => b.items.length > 0);

  return (
    <section id="queue" className="scroll-mt-24">
      <SectionHead
        n="04"
        title="Action queue"
        note="interviews · replies · deadlines"
        right={
          <span className="flex gap-2">
            <span className="border border-oxblood px-2 py-1 font-mono text-[10px] font-bold tracking-[0.1em] text-oxblood">
              {overdue.length} OVERDUE
            </span>
            <span className="border border-amber px-2 py-1 font-mono text-[10px] font-bold tracking-[0.1em] text-[#9a6a20]">
              {today.length} TODAY
            </span>
          </span>
        }
      />

      <div className="sheet grain overflow-hidden">
        {active.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-4 py-14 text-center">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#1E4D33" strokeWidth="1.3" aria-hidden>
              <path d="M4 12.5 9.5 18 20 6" />
            </svg>
            <p className="font-display text-[24px] tracking-[0.08em] uppercase">Queue clear</p>
            <p className="cap max-w-xs leading-relaxed">
              Nothing due. The desk will push here the moment a recruiter answers.
            </p>
          </div>
        )}

        {active.map((b) => {
          const accent =
            b.key === "overdue" ? "#8E1B1B" : b.key === "today" ? "#C98A2E" : b.key === "done" ? "#8A8272" : "#1E4D33";
          return (
            <div key={b.key}>
              <div
                className="flex items-center justify-between border-y border-ink px-4 py-1.5 first:border-t-0"
                style={{ background: b.key === "overdue" ? "#f3e6e2" : "#e5ded0" }}
              >
                <span
                  className="font-mono text-[10px] font-bold uppercase tracking-[0.16em]"
                  style={{ color: accent }}
                >
                  {b.key === "overdue" && <span className="mr-1.5 pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-oxblood align-middle" />}
                  {b.label}
                </span>
                <span className="font-mono text-[10px] font-bold text-khaki">
                  {String(b.items.length).padStart(2, "0")}
                </span>
              </div>

              <AnimatePresence initial={false}>
                {b.items.map((a) => {
                  const d = new Date(a.dueAt);
                  const isDone = a.done;
                  return (
                    <motion.div
                      key={a.id}
                      layout
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className={`ledger-row grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 px-4 py-3 sm:grid-cols-[96px_minmax(0,1fr)_auto] sm:gap-x-5 ${
                        isDone ? "opacity-50" : ""
                      }`}
                      style={
                        b.key === "overdue" && !isDone
                          ? { boxShadow: "inset 3px 0 0 0 #8E1B1B" }
                          : undefined
                      }
                    >
                      <div className="pt-0.5">
                        <div
                          className="font-mono text-[12px] font-bold leading-none"
                          style={{ color: isDone ? "#8A8272" : b.key === "overdue" ? "#8E1B1B" : "#161410" }}
                        >
                          {fmt(d)}
                        </div>
                        <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-khaki">
                          {dayLabel(d, now)}
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <span
                            className="border px-1.5 py-0.5 font-mono text-[8.5px] font-bold tracking-[0.12em]"
                            style={{ borderColor: accent, color: accent }}
                          >
                            {KIND_TAG[a.kind] ?? "TASK"}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink70">
                            {a.company}
                          </span>
                          {a.priority === "high" && !isDone && (
                            <span className="bg-oxblood px-1.5 py-0.5 font-mono text-[8.5px] font-bold tracking-[0.1em] text-panel">
                              PRIORITY
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-[14.5px] leading-snug font-semibold ${isDone ? "line-through" : ""}`}
                        >
                          {a.label}
                        </p>
                        {a.detail && (
                          <p className="mt-1 max-w-2xl text-[12px] leading-[1.6] text-ink70">
                            {a.detail}
                          </p>
                        )}
                      </div>

                      <div className="col-span-2 mt-2 flex items-center gap-2 sm:col-span-1 sm:mt-0 sm:justify-end">
                        <svg
                          width="17"
                          height="17"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke={accent}
                          strokeWidth="1.5"
                          aria-hidden
                          className="hidden sm:block"
                        >
                          <path d={KIND_ICON[a.kind] ?? KIND_ICON.reply} />
                        </svg>
                        <button
                          onClick={() => onToggle(a.id, !isDone)}
                          className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                            isDone
                              ? "border-rule bg-white/50 text-khaki hover:border-ink hover:text-ink"
                              : "border-ink bg-white/60 hover:bg-ink hover:text-panel"
                          }`}
                        >
                          {isDone ? "Undo" : "Mark done"}
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
