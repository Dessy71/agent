"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SectionHead } from "./Metrics";
import Stamp from "./Stamp";
import { WORK_MODE_META, type CProfile, type CJob } from "@/lib/client";

const ROLES = [
  "Software Engineering",
  "Product Design",
  "Product Management",
  "Data & Analytics",
  "Growth Marketing",
  "Operations",
];
const TYPES = ["Full-time", "Contract", "Freelance", "Internship"];
const MARKETS = [
  "Accra & Tema",
  "Greater Accra",
  "Nationwide GH",
  "Africa-wide",
  "Global remote",
];

function Chip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border px-3 py-2 font-mono text-[11px] uppercase tracking-[0.1em] transition-all ${
        on
          ? "border-ink bg-ink text-panel shadow-[2px_2px_0_0_rgba(142,27,27,0.9)]"
          : "border-rule bg-white/45 text-ink70 hover:border-ink hover:bg-white"
      }`}
    >
      {children}
    </button>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2 border-b border-dashed border-[#d8d1bf] py-3 sm:grid-cols-[128px_minmax(0,1fr)] sm:gap-4">
      <div className="cap pt-2">{label}</div>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

export default function SearchBrief({
  profile,
  jobs,
  onDispatch,
  dispatching,
}: {
  profile: CProfile | null;
  jobs: CJob[];
  onDispatch: (modes: string[]) => Promise<void>;
  dispatching: boolean;
}) {
  const [modes, setModes] = useState<string[]>(
    profile?.workModes?.length ? profile.workModes : ["hybrid", "remote"]
  );
  const [roles, setRoles] = useState<string[]>(
    profile?.targetRoles?.length ? profile.targetRoles : ["Product Design"]
  );
  const [types, setTypes] = useState<string[]>(["Full-time", "Contract"]);
  const [markets, setMarkets] = useState<string[]>(["Accra & Tema", "Global remote"]);
  const [stamped, setStamped] = useState(Boolean(profile?.briefDispatched));

  const toggle = (arr: string[], set: (v: string[]) => void, v: string) =>
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const matching = jobs.filter(
    (j) => j.status === "sourced" || j.status === "vetted"
  ).filter((j) => modes.includes(j.workMode));

  const modeText = modes.length
    ? modes
        .map((m) => WORK_MODE_META.find((x) => x.key === m)?.label.toLowerCase() ?? m)
        .join(" and ")
    : "no mode selected";

  const read = `I'm reading this as ${
    (profile?.seniority ?? "mid-level").toLowerCase()
  } ${(roles[0] ?? "product").toLowerCase()} work, ${types[0]?.toLowerCase() ?? "full-time"} preferred — ${modeText}. So I'll weight ${
    modes.includes("hybrid") || modes.includes("onsite")
      ? "Accra-based office postings first, "
      : ""
  }${
    modes.includes("remote")
      ? "then Africa-friendly distributed roles with overlap no worse than 14:00–18:00 GMT, "
      : ""
  }${
    modes.includes("relocation")
      ? "and sponsored relocation packages, " : ""
  }and drop anything demanding EU-only hours or five days on-site when you asked for hybrid. Floor is GHS ${
    profile?.salaryGhs ?? 18000
  }/mo or USD ${profile?.salaryUsd ?? 3500}/mo for remote. ${
    matching.length
      ? `${matching.length} of ${jobs.length} tracked roles match your mode filter right now.`
      : `No tracked role matches that mode filter yet — I'll widen the scan.`
  }`;

  async function dispatch() {
    if (stamped) return;
    setStamped(true);
    await onDispatch(modes);
  }

  return (
    <section id="brief" className="scroll-mt-24">
      <SectionHead
        n="02"
        title="Search brief"
        note="the gate — nothing sends until you confirm"
        right={
          <span
            className={`cap !tracking-[0.16em] ${stamped ? "!text-forest" : "!text-oxblood"}`}
          >
            {stamped ? "● dispatch open" : "○ awaiting confirmation"}
          </span>
        }
      />

      <div className="relative grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        {/* ── the brief card ─────────────────────────────── */}
        <div className="relative sheet grain p-4 sm:p-6">
          <div className="mb-1 flex items-start justify-between gap-4">
            <div>
              <div className="cap mb-1.5">Form AD/02 — search authorisation</div>
              <h3 className="font-display text-[30px] leading-[0.95] tracking-[0.04em] uppercase sm:text-[40px]">
                What kind of job
                <br />
                am I looking for?
              </h3>
            </div>
            <div className="hidden shrink-0 border border-ink px-2 py-1 text-right sm:block">
              <div className="cap">Applicant</div>
              <div className="font-mono text-[11px] font-bold">
                {(profile?.fullName ?? "—").split(" ")[0]}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <div className="cap mb-2">Role family</div>
            <div className="flex flex-wrap gap-1.5">
              {ROLES.map((r) => (
                <Chip
                  key={r}
                  on={roles.includes(r)}
                  onClick={() => toggle(roles, setRoles, r)}
                >
                  {r}
                </Chip>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex items-baseline gap-2">
              <span className="cap">Work mode</span>
              <span className="cap !text-oxblood">— pick what you’ll accept</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {WORK_MODE_META.map((m) => {
                const on = modes.includes(m.key);
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => toggle(modes, setModes, m.key)}
                    aria-pressed={on}
                    className={`group border px-3 py-3 text-left transition-all ${
                      on
                        ? "border-ink bg-ink text-panel shadow-[3px_3px_0_0_#8E1B1B]"
                        : "border-rule bg-white/45 hover:border-ink hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-[21px] leading-none tracking-[0.06em] uppercase">
                        {m.label}
                      </span>
                      <span
                        className={`flex h-4 w-4 items-center justify-center border ${
                          on ? "border-panel bg-oxblood" : "border-rule bg-white"
                        }`}
                      >
                        {on && (
                          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
                            <path d="M1 5.2 3.8 8 9 2" fill="none" stroke="#F5F1E7" strokeWidth="2" />
                          </svg>
                        )}
                      </span>
                    </div>
                    <div
                      className={`mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.08em] ${
                        on ? "text-[#b6ae9c]" : "text-khaki"
                      }`}
                    >
                      {m.hint}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <div className="cap mb-2">Employment type</div>
              <div className="flex flex-wrap gap-1.5">
                {TYPES.map((t) => (
                  <Chip key={t} on={types.includes(t)} onClick={() => toggle(types, setTypes, t)}>
                    {t}
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <div className="cap mb-2">Target market</div>
              <div className="flex flex-wrap gap-1.5">
                {MARKETS.map((t) => (
                  <Chip
                    key={t}
                    on={markets.includes(t)}
                    onClick={() => toggle(markets, setMarkets, t)}
                  >
                    {t}
                  </Chip>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-3 border-t border-ink pt-4 sm:grid-cols-4">
            {[
              { k: "Seniority", v: profile?.seniority ?? "Mid-level" },
              { k: "Floor · GHS", v: `GH₵ ${profile?.salaryGhs ?? 18000}/mo` },
              { k: "Floor · USD", v: `$${profile?.salaryUsd ?? 3500}/mo` },
              { k: "Notice", v: profile?.noticePeriod ?? "2 weeks" },
            ].map((f) => (
              <div key={f.k}>
                <div className="cap mb-1">{f.k}</div>
                <div className="font-mono text-[13px] font-bold">{f.v}</div>
              </div>
            ))}
          </div>

          {/* stamp lands here */}
          <AnimatePresence>
            {stamped && (
              <motion.div
                key="stamp"
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute right-2 bottom-2 z-20 sm:right-6 sm:bottom-6"
              >
                <Stamp label="DISPATCHED" size={168} rotate={-13} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── agent's read + dispatch ────────────────────── */}
        <div className="flex flex-col gap-4">
          <div className="sheet grain flex-1 p-4 sm:p-5">
            <div className="mb-3 flex items-center gap-2 border-b border-ink pb-2">
              <span className="h-2 w-2 rounded-full bg-oxblood pulse-dot" />
              <span className="cap-ink">Agent’s read of your brief</span>
            </div>
            <p className="font-mono text-[12px] leading-[1.75] text-ink70">{read}</p>

            <div className="mt-4 border border-rule bg-white/50 p-3">
              <div className="cap mb-2">First roles I’d send you</div>
              {matching.length ? (
                <ul className="space-y-1.5">
                  {matching.slice(0, 4).map((j) => (
                    <li key={j.id} className="flex items-baseline justify-between gap-3">
                      <span className="truncate text-[13px] font-medium">
                        {j.title}
                        <span className="text-khaki"> · {j.company}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[10.5px] font-bold text-forest">
                        {j.matchScore}%
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="font-mono text-[11px] text-khaki">
                  No matches under this filter yet.
                </p>
              )}
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.985 }}
            onClick={() => void dispatch()}
            disabled={dispatching || stamped}
            className={`relative w-full overflow-hidden border px-5 py-5 text-left transition-colors ${
              stamped
                ? "cursor-default border-forest bg-forest text-panel"
                : "border-ink bg-ink text-panel hover:bg-oxblood"
            } disabled:opacity-100`}
          >
            <span className="cap !text-[#b6ae9c]">
              {stamped ? "Desk is running" : "Agent gate"}
            </span>
            <span className="mt-1.5 block font-display text-[30px] leading-none tracking-[0.1em] uppercase sm:text-[36px]">
              {dispatching ? "Dispatching…" : stamped ? "Dispatch open" : "Confirm & dispatch"}
            </span>
            <span className="mt-2 block font-mono text-[10.5px] tracking-[0.06em] text-[#cfc7b6]">
              {stamped
                ? `${matching.length} matches promoted · applying under your rules`
                : `I'll apply on your behalf to ${matching.length} matching roles and log every send`}
            </span>
            {!stamped && (
              <svg
                className="absolute right-4 top-1/2 -translate-y-1/2 opacity-70"
                width="46"
                height="46"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                aria-hidden
              >
                <path d="M4 12h15M13 6l6 6-6 6" />
              </svg>
            )}
          </motion.button>

          <p className="cap leading-[1.7]">
            The desk will not send anything before this stamp. Change the filter any time —
            the brief re-runs on save.
          </p>
        </div>
      </div>
    </section>
  );
}
