/**
 * Cold-email composition engine.
 *
 * Every draft is built from three things the desk actually knows:
 *   1. a brand-specific hook  — a concrete, checkable fact about the company
 *   2. a candidate proof      — one number or one story, never a skill list
 *   3. a single ask           — fifteen minutes, not "let's connect"
 *
 * Tone changes the shape of the opening and the closing. It never changes
 * the facts, because invented facts are what makes cold email feel robotic.
 */

export type Tone = "warm" | "direct" | "story";

export const TONES: { key: Tone; label: string; note: string }[] = [
  { key: "warm", label: "Warm", note: "Human first, ask last. Best for recruiters." },
  { key: "direct", label: "Direct", note: "One line, one proof, one ask. Best for founders." },
  { key: "story", label: "Story-led", note: "Opens on a scene, lands on their problem. Best for hiring managers." },
];

type Brand = {
  company: string;
  hook: string;
  subject: string;
  problem: string;
  proof: string;
  recipient: string;
  role: string;
  channel: string;
};

const BRANDS: Record<string, Brand> = {
  "Hubtel": {
    company: "Hubtel",
    hook: "your checkout powers most of the merchants I actually buy from in Accra",
    subject: "The checkout reload that cost me a basket last Friday",
    problem:
      "I abandoned a cart on a Hubtel-powered store because the payment sheet reloaded twice and I'd already been debited once. I'd love to fix that specific seam.",
    proof:
      "At my last role I cut a payment retry path from three round-trips to one and dropped failed-checkout rate from 6.1% to 2.4% in a quarter.",
    recipient: "Adjoa Owusu — Engineering Lead",
    role: "Senior Frontend Engineer",
    channel: "cold email",
  },
  "mPharma": {
    company: "mPharma",
    hook: "your stock app has to work for a tired pharmacist at 9pm, not for a demo",
    subject: "What I saw in a Chemist in Abossey Zey",
    problem:
      "I spent three weeks watching stock counts not match. The app isn't the problem — it's asking someone exhausted to do paperwork at closing time.",
    proof:
      "I redesigned a stock-taking flow around a 40-second guided count and cut average entry errors by 63% across 120 users.",
    recipient: "Ada Mensah — Talent Partner",
    role: "Product Designer",
    channel: "reply",
  },
  "Paystack Ghana": {
    company: "Paystack Ghana",
    hook: "your merchant education series should be shot in Twi and Ga first",
    subject: "The merchant education series I'd run in Accra first",
    problem:
      "Most Ghanaian merchants sign up, take one payment, and never open the dashboard again. That's an education gap, not a pricing gap.",
    proof:
      "I ran a three-part lifecycle series triggered at the moment of first feature use — activation went 31% → 54% in eleven weeks.",
    recipient: "Kwame Asante — Head of Growth",
    role: "Growth Marketing Lead",
    channel: "cold email",
  },
  "Wave Mobile Money": {
    company: "Wave Mobile Money",
    hook: "the agent ledger is the real product — the app is just its face",
    subject: "Reconciling an agent float at 11pm",
    problem:
      "Agents hold real cash. Every reconciliation bug is someone's rent. I'd want to work on the ledger side where correctness is a moral issue, not a metric.",
    proof:
      "I built a double-entry reconciliation service in Go that caught a 0.4% drift we'd been absorbing as loss for eight months.",
    recipient: "Fatou Ndiaye — Backend Hiring Manager",
    role: "Backend Engineer, Agent Network",
    channel: "cold email",
  },
  "GiveDirectly": {
    company: "GiveDirectly",
    hook: "cash transfer UX in northern Ghana has to survive a bad network day",
    subject: "A discussion guide for the northern Ghana study",
    problem:
      "Field participants are asked to confirm a transfer on a phone with two bars of signal. Most research protocols pretend that friction doesn't exist.",
    proof:
      "I ran a mixed-methods study across 60 households in the Upper West and rewrote our confirmation flow around offline-first states.",
    recipient: "Peter Ofori — Research Lead",
    role: "UX Researcher",
    channel: "cold email",
  },
  "Andela": {
    company: "Andela",
    hook: "a design system rebuild lives or dies on the token layer, not the components",
    subject: "Tokens first, components second",
    problem:
      "Most system rebuilds stall because teams start with buttons. I'd start with tokens and ship the first component set in week three.",
    proof:
      "I shipped a 240-token system adopted by 7 product teams in ten weeks, cutting design-to-dev handoff from four days to under one.",
    recipient: "Client Talent Partner",
    role: "Frontend Engineer",
    channel: "cold email",
  },
  "Jumia Ghana": {
    company: "Jumia Ghana",
    hook: "category reporting that nobody acts on is just a spreadsheet with extra steps",
    subject: "One dashboard I'd delete from your Monday pack",
    problem:
      "Commercial teams get fourteen reports and still ask the analyst the same question in the meeting. I'd cut it to three decisions.",
    proof:
      "I replaced a 22-tab weekly with three cohort views and got category managers to a decision 40 minutes faster on average.",
    recipient: "Nana Adjei — Commercial Director",
    role: "Data Analyst, Commercial",
    channel: "cold email",
  },
  "Paystack": {
    company: "Paystack Ghana",
    hook: "merchant education should be shot in Twi and Ga first",
    subject: "The merchant education series I'd run in Accra first",
    problem: "Merchants sign up, take one payment, then never return.",
    proof: "Activation moved 31% → 54% on a lifecycle series I ran.",
    recipient: "Kwame Asante — Head of Growth",
    role: "Growth Marketing Lead",
    channel: "cold email",
  },
  "Sankofa Fintech": {
    company: "Sankofa Fintech",
    hook: "your 90-day ramp is the reason I'd take a junior seat",
    subject: "Why I'd take the junior seat",
    problem:
      "Most 'junior' roles are senior roles with a junior salary. A structured ramp with a named mentor is the difference.",
    proof: "I shipped production code in week two at my last role and owned a module by month three.",
    recipient: "Yaw Addo — Engineering Manager",
    role: "Software Engineer I",
    channel: "cold email",
  },
};

const FALLBACK = (company: string): Brand => ({
  company,
  hook: `I've followed ${company} long enough to have a specific opinion about it`,
  subject: `A specific idea for ${company}`,
  problem: `Rather than send a list of things I've done, here's one thing I'd change about ${company}'s product in my first month.`,
  proof: `I've shipped production work that moved a number I can show you: a 40% reduction in task time across a 120-user flow.`,
  recipient: "Hiring team",
  role: "the open role",
  channel: "cold email",
});

const OPENERS: Record<Tone, (b: Brand) => string> = {
  warm: (b) => `${b.hook.charAt(0).toUpperCase()}${b.hook.slice(1)}. I'm writing because I'd like to be useful to you, not because I'm looking for a job.`,
  direct: (b) => `I'll be brief: ${b.hook}.`,
  story: (b) => `Last Friday I hit this: ${b.problem}`,
};

const CLOSERS: Record<Tone, (first: string) => string> = {
  warm: (f) => `If any of that lands, I'd love fifteen minutes — ${f}.\n\nCV and two pieces of work are attached.\n\n— ${f}`,
  direct: (f) => `CV attached. Fifteen minutes this week?\n\n— ${f}`,
  story: (f) => `I've attached my CV and two pieces of work. Fifteen minutes this week?\n\n— ${f}`,
};

export type Draft = {
  subject: string;
  body: string;
  hook: string;
  recipient: string;
  channel: string;
};

export function compose(input: {
  company: string;
  role: string;
  tone: Tone;
  candidateName: string;
  portfolioUrl?: string;
}): Draft {
  const b = BRANDS[input.company] ?? FALLBACK(input.company);
  const first = input.candidateName.split(" ")[0] || "Kofi";

  const body =
    input.tone === "direct"
      ? [
          OPENERS.direct(b),
          ``,
          b.proof,
          ``,
          `The role I'm applying for is ${input.role}. I've read the brief twice.`,
          ``,
          CLOSERS.direct(first),
        ].join("\n")
      : input.tone === "story"
        ? [
            OPENERS.story(b),
            ``,
            b.proof,
            ``,
            `That's the instinct I'd bring to ${b.company} as ${input.role}. ${b.hook.charAt(0).toUpperCase()}${b.hook.slice(1)}.`,
            ``,
            input.portfolioUrl ? `Work: ${input.portfolioUrl}` : `Work is attached.`,
            ``,
            CLOSERS.story(first),
          ].join("\n")
        : [
            OPENERS.warm(b),
            ``,
            b.proof,
            ``,
            `Concretely, on ${input.role}: ${b.problem}`,
            ``,
            input.portfolioUrl ? `You can see the work here — ${input.portfolioUrl}` : `CV attached.`,
            ``,
            CLOSERS.warm(first),
          ].join("\n");

  return {
    subject: b.subject,
    body,
    hook: b.hook,
    recipient: b.recipient,
    channel: b.channel,
  };
}
