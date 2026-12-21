"use client";

import { motion } from "framer-motion";

type Metrics = {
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
};

const STATUS_LABEL: Record<string, string> = {
  sourced: "Sourced",
  vetted: "Vetted",
  applied: "Applied",
  reply_due: "Reply due",
  interview: "Interview",
  offer: "Offer",
  passed: "Passed",
};

const STATUS_COLOR: Record<string, string> = {
  sourced: "#8A8272",
  vetted: "#C98A2E",
  applied: "#1E4D33",
  reply_due: "#8E1B1B",
  interview: "#1E4D33",
  offer: "#1E4D33",
  passed: "#b0a894",
};

const MODE_LABEL: Record<string, string> = {
  onsite: "On-site",
  hybrid: "Hybrid",
  remote: "Remote",
  relocation: "Relocation",
};

function Figure({
  n,
  label,
  accent,
  sub,
}: {
  n: string;
  label: string;
  accent?: string;
  sub?: string;
}) {
  return (
    <div className="min-w-0 flex-1 px-4 py-3.5 sm:px-5">
      <div className="cap mb-2">{label}</div>
      <div
        className="font-mono text-[30px] font-bold leading-none tracking-tight sm:text-[36px]"
        style={{ color: accent ?? "#161410" }}
      >
        {n}
      </div>
      {sub && (
        <div className="mt-1.5 truncate font-mono text-[9.5px] uppercase tracking-[0.1em] text-khaki">
          {sub}
        </div>
      )}
    </div>
  );
}

export default function Metrics({ m }: { m: Metrics }) {
  const maxSource = Math.max(1, ...m.sourceSplit.map((s) => s.c));
  const maxMode = Math.max(1, ...m.modeSplit.map((s) => s.c));

  return (
    <section id="metrics" className="scroll-mt-24">
      <SectionHead n="06" title="Application ledger" note="rolling 7 days · GMT" />

      <div className="sheet grain overflow-hidden">
        <div className="grid grid-cols-2 divide-x divide-y divide-[#d8d1bf] sm:grid-cols-3 sm:divide-y-0 lg:grid-cols-6">
          <Figure n={String(m.appliedToday)} label="Applied today" sub="since 00:00" />
          <Figure
            n={String(m.appliedWeek)}
            label="Applied · 7d"
            sub={`${m.sourced} still to work`}
          />
          <Figure
            n={m.replyRate + "%"}
            label="Reply rate"
            accent={m.replyRate >= 30 ? "#1E4D33" : "#8E1B1B"}
            sub={`${m.replies} of ${m.contacted} answered`}
          />
          <Figure n="4.2d" label="Median response" sub="first reply" />
          <Figure
            n={String(m.openDue)}
            label="Actions open"
            accent={m.openDue ? "#C98A2E" : undefined}
            sub={`${m.total} roles tracked`}
          />
          <Figure
            n={String(m.overdue)}
            label="Overdue"
            accent={m.overdue ? "#8E1B1B" : "#1E4D33"}
            sub={m.overdue ? "needs you now" : "clear"}
          />
        </div>

        <div className="perf mx-5" />

        <div className="grid gap-6 px-4 py-5 sm:px-5 lg:grid-cols-3">
          <div>
            <div className="cap mb-3">Pipeline depth</div>
            <div className="space-y-1.5">
              {m.statusSplit
                .slice()
                .sort((a, b) => (STATUS_LABEL[a.status] ?? "").localeCompare(STATUS_LABEL[b.status] ?? ""))
                .map((s) => (
                  <div key={s.status} className="flex items-center gap-2">
                    <span className="w-[74px] shrink-0 font-mono text-[10px] uppercase tracking-[0.06em] text-ink70">
                      {STATUS_LABEL[s.status] ?? s.status}
                    </span>
                    <div className="h-3 flex-1 bg-panel2">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${(s.c / Math.max(1, m.total)) * 100}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="h-3"
                        style={{ background: STATUS_COLOR[s.status] ?? "#8A8272" }}
                      />
                    </div>
                    <span className="w-5 text-right font-mono text-[10px] font-bold">{s.c}</span>
                  </div>
                ))}
            </div>
          </div>

          <div>
            <div className="cap mb-3">Work mode split</div>
            <div className="space-y-1.5">
              {m.modeSplit.map((s) => (
                <div key={s.mode} className="flex items-center gap-2">
                  <span className="w-[74px] shrink-0 font-mono text-[10px] uppercase tracking-[0.06em] text-ink70">
                    {MODE_LABEL[s.mode] ?? s.mode}
                  </span>
                  <div className="h-3 flex-1 bg-panel2">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(s.c / maxMode) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="h-3 bg-ink"
                    />
                  </div>
                  <span className="w-5 text-right font-mono text-[10px] font-bold">{s.c}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="cap mb-3">Sourcing channels</div>
            <div className="space-y-1.5">
              {m.sourceSplit.map((s) => (
                <div key={s.source} className="flex items-center gap-2">
                  <span className="w-[104px] shrink-0 truncate font-mono text-[10px] tracking-[0.02em] text-ink70">
                    {s.source}
                  </span>
                  <div className="h-3 flex-1 bg-panel2">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(s.c / maxSource) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="h-3 bg-forest"
                    />
                  </div>
                  <span className="w-5 text-right font-mono text-[10px] font-bold">{s.c}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SectionHead({
  n,
  title,
  note,
  right,
}: {
  n: string;
  title: string;
  note?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-3.5 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-ink pb-2">
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-[11px] font-bold tracking-[0.16em] text-oxblood">
          § {n}
        </span>
        <h2 className="font-display text-[27px] leading-none tracking-[0.06em] uppercase sm:text-[34px]">
          {title}
        </h2>
        {note && <span className="cap hidden sm:inline">{note}</span>}
      </div>
      {right}
    </div>
  );
}
