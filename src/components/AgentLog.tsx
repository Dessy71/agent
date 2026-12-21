"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import type { CLog as LogLine } from "@/lib/client";

const KIND_COLOR: Record<string, string> = {
  scan: "#8A8272",
  match: "#1E4D33",
  apply: "#8E1B1B",
  mail: "#C98A2E",
  note: "#4A453C",
  warn: "#B83A2F",
};

const KIND_TAG: Record<string, string> = {
  scan: "SCN",
  match: "MTC",
  apply: "APL",
  mail: "EML",
  note: "NTE",
  warn: "WRN",
};

function stamp(ts: string | Date) {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "--:--:--";
  return d.toLocaleTimeString("en-GB", { hour12: false });
}

export function AgentLogTicker({
  log,
  live,
  variant = "rail",
}: {
  log: LogLine[];
  live: boolean;
  variant?: "rail" | "inline";
}) {
  const reduce = useReducedMotion();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (variant === "rail") endRef.current?.scrollIntoView({ block: "end" });
  }, [log.length, variant]);

  const body = (
    <>
      <div className="flex items-center justify-between border-b border-ink bg-ink px-3 py-2 text-panel">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
          § Agent log
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className={`h-1.5 w-1.5 rounded-full ${live ? "bg-oxblood-lt pulse-dot" : "bg-[#5b554a]"}`}
          />
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#8A8272]">
            {live ? "live" : "hold"}
          </span>
        </span>
      </div>

      <div className="thin-scroll flex-1 overflow-y-auto px-3 py-2">
        <AnimatePresence initial={false}>
          {log.map((l) => (
            <motion.div
              key={l.id}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, y: -14, backgroundColor: "#efe4cf" }}
              animate={{ opacity: 1, y: 0, backgroundColor: "rgba(0,0,0,0)" }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="border-b border-dashed border-[#d8d1bf] py-2"
            >
              <div className="mb-1 flex items-center gap-2">
                <span
                  className="font-mono text-[9px] font-bold tracking-[0.1em]"
                  style={{ color: KIND_COLOR[l.kind] ?? "#4A453C" }}
                >
                  {KIND_TAG[l.kind] ?? "LOG"}
                </span>
                <span className="font-mono text-[9px] tracking-[0.06em] text-khaki">
                  {stamp(l.ts)}
                </span>
              </div>
              <p className="font-mono text-[10.5px] leading-[1.55] text-ink70 break-words">
                {l.message}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={endRef} />
        {log.length === 0 && (
          <p className="py-6 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-khaki">
            waiting for brief…
          </p>
        )}
      </div>

      <div className="border-t border-ink bg-panel2 px-3 py-2">
        <p className="font-mono text-[9px] uppercase leading-relaxed tracking-[0.1em] text-khaki">
          Desk auto-applies only after brief confirmation. Every send is logged.
        </p>
      </div>
    </>
  );

  if (variant === "rail") {
    return (
      <aside className="hidden xl:flex fixed right-0 top-0 z-40 h-screen w-[300px] flex-col border-l border-ink bg-panel">
        {body}
      </aside>
    );
  }

  return (
    <div className="flex h-[420px] flex-col border border-ink bg-panel shadow-[3px_3px_0_0_rgba(22,20,16,0.14)] xl:hidden">
      {body}
    </div>
  );
}
