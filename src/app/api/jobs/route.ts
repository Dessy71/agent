import { db } from "@/db";
import { jobs, actions, agentLog } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

/** Move a card across the pipeline and log the move. */
export async function POST(req: Request) {
  try {
    const { id, status } = await req.json();
    const allowed = [
      "sourced",
      "vetted",
      "applied",
      "reply_due",
      "interview",
      "offer",
      "passed",
    ];
    if (!id || !allowed.includes(status)) {
      return Response.json({ error: "bad payload" }, { status: 400 });
    }

    const [job] = await db.select().from(jobs).where(eq(jobs.id, Number(id)));
    if (!job) return Response.json({ error: "not found" }, { status: 404 });

    const patch: Record<string, unknown> = { status };
    if (["applied", "reply_due", "interview", "offer"].includes(status)) {
      patch.contactedAt = job.contactedAt ?? new Date();
    }
    if (status === "reply_due") {
      const d = new Date();
      d.setDate(d.getDate() + 2);
      patch.dueAt = d;
      await db.insert(actions).values({
        jobId: job.id,
        company: job.company,
        kind: "reply",
        label: `Reply due — ${job.title}`,
        detail: `Auto-queued when ${job.company} moved to reply-due.`,
        dueAt: d,
        priority: "normal",
      });
    }

    await db.update(jobs).set(patch).where(eq(jobs.id, job.id));

    await db.insert(agentLog).values({
      kind: status === "passed" ? "warn" : "apply",
      message: `${job.ref} ${job.company} · ${job.status} → ${status}`,
    });

    const updated = await db.select().from(jobs);
    const actionRows = await db.select().from(actions);
    return Response.json({ jobs: updated, actions: actionRows });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "move failed" },
      { status: 500 }
    );
  }
}
