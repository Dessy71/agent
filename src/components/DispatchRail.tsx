"use client";

const NAV = [
  { id: "intake", n: "01", label: "Intake" },
  { id: "brief", n: "02", label: "Brief" },
  { id: "pipeline", n: "03", label: "Pipeline" },
  { id: "queue", n: "04", label: "Queue" },
  { id: "studio", n: "05", label: "Studio" },
  { id: "metrics", n: "06", label: "Ledger" },
];

function go(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function DispatchRail({ live, due }: { live: boolean; due: number }) {
  return (
    <aside className="hidden lg:flex fixed left-0 top-0 z-40 h-screen w-[72px] flex-col items-center justify-between border-r border-ink bg-ink text-panel">
      <div className="flex w-full flex-col items-center">
        <div className="flex h-[72px] w-full items-center justify-center border-b border-[#3a352c]">
          <svg width="34" height="34" viewBox="0 0 34 34" aria-label="Accra Desk">
            <rect x="1" y="1" width="32" height="32" fill="none" stroke="#EDE7DA" strokeWidth="1.5" />
            <path d="M6 25 L17 7 L28 25" fill="none" stroke="#8E1B1B" strokeWidth="3" />
            <path d="M11 25 L17 15 L23 25" fill="none" stroke="#EDE7DA" strokeWidth="1.5" />
            <circle cx="17" cy="25" r="2" fill="#C98A2E" />
          </svg>
        </div>
        <nav className="flex flex-col items-center pt-3">
          {NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => go(item.id)}
              title={item.label}
              className="group flex h-[62px] w-[72px] flex-col items-center justify-center gap-1 border-b border-[#26231d] transition-colors hover:bg-[#26231d]"
            >
              <span className="font-mono text-[10px] tracking-[0.1em] text-[#8A8272] group-hover:text-amber">
                {item.n}
              </span>
              <span
                className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-[#cfc7b6] group-hover:text-panel"
                style={{ writingMode: "vertical-rl" }}
              >
                {item.label}
              </span>
            </button>
          ))}
        </nav>
      </div>

      <div className="flex w-full flex-col items-center gap-2 border-t border-[#3a352c] py-4">
        {due > 0 && (
          <span className="flex h-6 min-w-6 items-center justify-center bg-oxblood px-1 font-mono text-[10px] font-bold text-panel">
            {due}
          </span>
        )}
        <span
          className={`h-2.5 w-2.5 rounded-full ${live ? "bg-oxblood-lt pulse-dot" : "bg-[#5b554a]"}`}
        />
        <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#8A8272]">
          {live ? "on air" : "idle"}
        </span>
      </div>
    </aside>
  );
}

export function MobileBar({ due }: { due: number }) {
  return (
    <div className="sticky top-0 z-40 flex items-center justify-between border-b border-ink bg-ink px-4 py-2.5 text-panel lg:hidden">
      <div className="flex items-center gap-2.5">
        <svg width="22" height="22" viewBox="0 0 34 34" aria-hidden>
          <rect x="1" y="1" width="32" height="32" fill="none" stroke="#EDE7DA" strokeWidth="2" />
          <path d="M6 25 L17 7 L28 25" fill="none" stroke="#8E1B1B" strokeWidth="3.5" />
        </svg>
        <span className="font-display text-lg tracking-[0.14em]">ACCRA DESK</span>
      </div>
      <div className="flex items-center gap-3">
        {due > 0 && (
          <span className="bg-oxblood px-1.5 py-0.5 font-mono text-[10px] font-bold">
            {due} DUE
          </span>
        )}
        <button
          onClick={() => document.getElementById("queue")?.scrollIntoView({ behavior: "smooth" })}
          className="border border-[#5b554a] px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#cfc7b6]"
        >
          Actions
        </button>
      </div>
    </div>
  );
}
