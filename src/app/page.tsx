"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { DispatchRail, MobileBar } from "@/components/DispatchRail";
import { AgentLogTicker } from "@/components/AgentLog";
import Intake from "@/components/Intake";
import SearchBrief from "@/components/SearchBrief";
import Pipeline from "@/components/Pipeline";
import ActionQueue from "@/components/ActionQueue";
import ColdEmail from "@/components/ColdEmail";
import Metrics from "@/components/Metrics";
import type {
  CAction,
  CEmail,
  CJob,
  CLog,
  CMetrics,
  CProfile,
} from "@/lib/client";
import type { Tone } from "@/lib/email";

type State = {
  profile: CProfile | null;
  jobs: CJob[];
  actions: CAction[];
  emails: CEmail[];
  log: CLog[];
  metrics: CMetrics;
};

const EMPTY_METRICS: CMetrics = {
  appliedToday: 0,
  appliedWeek: 0,
  replies: 0,
  contacted: 0,
  replyRate: 0,
  openDue: 0,
  overdue: 0,
  sourced: 0,
  total: 0,
  modeSplit: [],
  statusSplit: [],
  sourceSplit: [],
};

export default function Home() {
  const [state, setState] = useState<State | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [dispatching, setDispatching] = useState(false);
  const [generating, setGenerating] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/state", { cache: "no-store" });
      if (!r.ok) throw new Error(`state ${r.status}`);
      const j = (await r.json()) as State;
      setState(j);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not reach the desk");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  // live log ticker
  useEffect(() => {
    const t = setInterval(async () => {
      try {
        const r = await fetch("/api/log", { cache: "no-store" });
        if (!r.ok) return;
        const j = (await r.json()) as { log: CLog[] };
        setState((s) => (s ? { ...s, log: j.log } : s));
      } catch {
        /* transient */
      }
    }, 5000);
    return () => clearInterval(t);
  }, []);

  async function saveProfile(patch: Partial<CProfile>) {
    setSaving(true);
    try {
      const r = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "save failed");
      setState((s) => (s ? { ...s, profile: j.profile } : s));
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function dispatchBrief(modes: string[]) {
    setDispatching(true);
    try {
      const r = await fetch("/api/dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workModes: modes }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "dispatch failed");
      setState((s) =>
        s ? { ...s, profile: j.profile, jobs: j.jobs, log: j.log } : s
      );
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Dispatch failed");
    } finally {
      setDispatching(false);
    }
  }

  async function moveJob(id: number, status: string) {
    const r = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const j = await r.json();
    if (r.ok) setState((s) => (s ? { ...s, jobs: j.jobs, actions: j.actions } : s));
  }

  async function toggleAction(id: number, done: boolean) {
    const r = await fetch("/api/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, done }),
    });
    const j = await r.json();
    if (r.ok) setState((s) => (s ? { ...s, actions: j.actions } : s));
  }

  async function generateEmail(payload: {
    company: string;
    role: string;
    tone: Tone;
    jobId?: number;
  }) {
    setGenerating(true);
    try {
      const r = await fetch("/api/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "compose failed");
      setState((s) => (s ? { ...s, emails: j.emails } : s));
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Compose failed");
    } finally {
      setGenerating(false);
    }
  }

  async function emailStatus(id: number, status: string) {
    const r = await fetch("/api/emails", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const j = await r.json();
    if (r.ok) setState((s) => (s ? { ...s, emails: j.emails } : s));
  }

  const due = state?.metrics.openDue ?? 0;
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  if (!state) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="sheet grain w-full max-w-md p-8 text-center">
          <div className="mx-auto mb-4 h-2.5 w-2.5 rounded-full bg-oxblood pulse-dot" />
          <p className="font-display text-[30px] leading-none tracking-[0.1em] uppercase">
            Opening the desk
          </p>
          <p className="cap mt-3">Loading manifest · please hold</p>
          {error && (
            <p className="mt-4 border border-oxblood bg-[#f3e6e2] px-3 py-2 font-mono text-[11px] text-oxblood">
              {error}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      {/* paper stock */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-30 opacity-[0.4] mix-blend-multiply"
        style={{
          backgroundImage: "url(images/paper.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      <DispatchRail live due={due} />
      <MobileBar due={due} />
      <AgentLogTicker log={state.log} live variant="rail" />

      <main className="relative z-10 lg:pl-[72px] xl:pr-[300px]">
        {/* ── masthead ─────────────────────────────────── */}
        <header className="relative overflow-hidden border-b border-ink">
          <img
            src="images/accra.jpg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-[50%_62%]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/88 to-ink/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-ink/45" />

          <div className="relative px-4 pt-4 pb-7 sm:px-7 sm:pt-5 sm:pb-10">
            {/* form header strip */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-[#5b554a] pb-3 sm:mb-9">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#b6ae9c]">
                Accra Desk · autonomous dispatch
              </span>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#b6ae9c]">
                File AD/{new Date().getFullYear()} · {today}
              </span>
              <span className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#b6ae9c]">
                <span className="h-1.5 w-1.5 rounded-full bg-oxblood-lt pulse-dot" />
                Desk status · {state.profile?.briefDispatched ? "on air" : "awaiting brief"}
              </span>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-[52rem]"
            >
              <p className="mb-3 font-mono text-[10.5px] uppercase tracking-[0.2em] text-amber">
                CV in · jobs out · Ghana &amp; remote
              </p>
              <h1 className="font-display text-[42px] leading-[0.88] tracking-[0.02em] text-panel uppercase sm:text-[72px] lg:text-[92px]">
                Your job hunt,
                <br />
                <span className="text-oxblood-lt">dispatched</span> from Accra.
              </h1>
              <p className="mt-4 max-w-xl text-[14px] leading-[1.7] text-[#d6cfbe] sm:text-[15.5px]">
                Hand over the CV and a portfolio link. The desk reads them, tells you
                exactly what kind of role it’s chasing — on-site, hybrid, remote or
                relocation — and only then starts applying. Every send, every reply and
                every interview lands in one ledger you can actually work from.
              </p>

              <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
                {[
                  { n: String(state.metrics.total), l: "roles tracked" },
                  { n: String(state.metrics.appliedWeek), l: "applied · 7d" },
                  { n: `${state.metrics.replyRate}%`, l: "reply rate" },
                  { n: String(due), l: "actions due" },
                ].map((s) => (
                  <div key={s.l}>
                    <div className="font-mono text-[24px] leading-none font-bold text-panel sm:text-[30px]">
                      {s.n}
                    </div>
                    <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#a49b89]">
                      {s.l}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </header>

        {error && (
          <div className="border-b border-ink bg-[#f3e6e2] px-4 py-2.5 sm:px-7">
            <p className="font-mono text-[11px] tracking-[0.04em] text-oxblood">
              ⚠ {error}
            </p>
          </div>
        )}

        {/* ── sections ─────────────────────────────────── */}
        <div className="space-y-14 px-4 py-10 sm:space-y-16 sm:px-7 sm:py-14">
          <Intake
            profile={state.profile}
            onSave={saveProfile}
            saving={saving}
          />

          <SearchBrief
            profile={state.profile}
            jobs={state.jobs}
            onDispatch={dispatchBrief}
            dispatching={dispatching}
          />

          {/* tear-line between brief and pipeline */}
          <div className="perf" aria-hidden />

          <Pipeline jobs={state.jobs} onMove={moveJob} />

          <ActionQueue actions={state.actions} onToggle={toggleAction} />

          <div className="perf" aria-hidden />

          <ColdEmail
            emails={state.emails}
            jobs={state.jobs}
            profileName={state.profile?.fullName ?? ""}
            portfolio={state.profile?.portfolioUrl ?? ""}
            onGenerate={generateEmail}
            onStatus={emailStatus}
            generating={generating}
          />

          {/* mobile agent log */}
          <div className="xl:hidden">
            <div className="mb-3.5 flex items-end justify-between border-b border-ink pb-2">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-[11px] font-bold tracking-[0.16em] text-oxblood">
                  § 07
                </span>
                <h2 className="font-display text-[27px] leading-none tracking-[0.06em] uppercase">
                  Agent log
                </h2>
              </div>
              <span className="cap">live · 5s</span>
            </div>
            <AgentLogTicker log={state.log} live variant="inline" />
          </div>

          <Metrics m={state.metrics} />
        </div>

        {/* ── footer ───────────────────────────────────── */}
        <footer className="border-t border-ink bg-ink px-4 py-8 text-panel sm:px-7">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <div className="font-display text-[30px] leading-none tracking-[0.1em] uppercase">
                Accra Desk
              </div>
              <p className="mt-2 max-w-md font-mono text-[10.5px] leading-[1.7] text-[#a49b89]">
                An autonomous job desk for Ghana-based applicants. Applications are sent
                only after you stamp the brief. Nothing leaves the desk unlogged.
              </p>
            </div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#a49b89]">
              <div>Desk hours · 08:00–19:00 GMT</div>
              <div className="mt-1.5">Tema · Accra · Kumasi · Remote</div>
              <div className="mt-1.5 text-[#6f6858]">
                File AD/{new Date().getFullYear()} — sheet 01 of 07
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
