import { db } from "@/db";
import { profiles, jobs, agentLog } from "@/db/schema";
import { eq, inArray, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

/**
 * DISPATCH — the gate. Nothing is applied to until the user confirms the
 * search brief. On dispatch the desk stamps the brief, promotes vetted
 * matches, and starts ticking the agent log.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const modes: string[] = Array.isArray(body.workModes) ? body.workModes : [];

    const [profile] = await db.select().from(profiles).limit(1);
    if (!profile) {
      return Response.json({ error: "Complete intake first" }, { status: 400 });
    }

    if (modes.length) {
      await db
        .update(profiles)
        .set({ workModes: modes, briefDispatched: true, updatedAt: new Date() })
        .where(eq(profiles.id, profile.id));
    } else {
      await db
        .update(profiles)
        .set({ briefDispatched: true, updatedAt: new Date() })
        .where(eq(profiles.id, profile.id));
    }

    const allowed = modes.length ? modes : (profile.workModes as string[]);

    // Promote sourced → vetted where the work mode matches the brief.
    const promotable = await db
      .select({ id: jobs.id, company: jobs.company, ref: jobs.ref, mode: jobs.workMode, score: jobs.matchScore })
      .from(jobs)
      .where(eq(jobs.status, "sourced"));

    const hits = promotable.filter((j) => allowed.includes(j.mode));
    if (hits.length) {
      await db
        .update(jobs)
        .set({ status: "vetted" })
        .where(inArray(jobs.id, hits.map((h) => h.id)));
    }

    await db.insert(agentLog).values({
      kind: "scan",
      message: `Brief confirmed · modes [${allowed.join(", ")}] · ${promotable.length} open sourced`,
    });
    for (const h of hits.slice(0, 4)) {
      await db.insert(agentLog).values({
        kind: "match",
        message: `${h.ref} ${h.company} · ${h.score}% match · ${h.mode}`,
      });
    }
    await db.insert(agentLog).values({
      kind: "apply",
      message: `Dispatch opened · ${hits.length} roles promoted to vetted`,
    });

    const jobRows = await db.select().from(jobs);
    const logRows = await db.execute(
      sql`select id, ts, kind, message from agent_log order by id desc limit 40`
    );
    const [p] = await db.select().from(profiles).limit(1);

    return Response.json({
      profile: p,
      jobs: jobRows,
      promoted: hits.length,
      log: (logRows.rows as Array<{ id: number; ts: Date; kind: string; message: string }>).reverse(),
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "dispatch failed" },
      { status: 500 }
    );
  }
}
