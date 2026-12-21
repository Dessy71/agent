import { db } from "@/db";
import { profiles, jobs, actions, emails, agentLog } from "@/db/schema";
import { desc, gte, eq, sql, count } from "drizzle-orm";
import {
  SEED_JOBS,
  SEED_ACTIONS,
  SEED_EMAILS,
  SEED_LOG,
  DEFAULT_PROFILE,
} from "@/lib/seed";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function ensureSeeded() {
  const [row] = await db.select({ c: count() }).from(jobs);
  if (row.c > 0) return;

  await db.insert(profiles).values(DEFAULT_PROFILE as never).onConflictDoNothing();
  await db.insert(jobs).values(SEED_JOBS as never);
  await db.insert(actions).values(SEED_ACTIONS as never);
  await db.insert(emails).values(SEED_EMAILS as never);
  await db.insert(agentLog).values(SEED_LOG as never);
}

export async function GET() {
  try {
    await ensureSeeded();

    const [profile] = await db.select().from(profiles).limit(1);
    const jobRows = await db.select().from(jobs).orderBy(desc(jobs.id));
    const actionRows = await db
      .select()
      .from(actions)
      .orderBy(actions.done, actions.dueAt);
    const emailRows = await db
      .select()
      .from(emails)
      .orderBy(desc(emails.id))
      .limit(6);
    const logRows = await db
      .select()
      .from(agentLog)
      .orderBy(desc(agentLog.id))
      .limit(40);

    const now = new Date();
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);
    const weekAgo = new Date(now.getTime() - 7 * 86400000);

    const appliedToday = await db
      .select({ c: count() })
      .from(jobs)
      .where(sql`${jobs.status} in ('applied','reply_due','interview','offer') and ${jobs.contactedAt} >= ${todayStart}`);

    const appliedWeek = await db
      .select({ c: count() })
      .from(jobs)
      .where(sql`${jobs.status} in ('applied','reply_due','interview','offer') and ${jobs.contactedAt} >= ${weekAgo}`);

    const replies = await db
      .select({ c: count() })
      .from(jobs)
      .where(sql`${jobs.status} in ('reply_due','interview','offer')`);

    const contacted = await db
      .select({ c: count() })
      .from(jobs)
      .where(sql`${jobs.status} in ('applied','reply_due','interview','offer')`);

    const modeSplit = await db
      .select({ mode: jobs.workMode, c: count() })
      .from(jobs)
      .groupBy(jobs.workMode);

    const statusSplit = await db
      .select({ status: jobs.status, c: count() })
      .from(jobs)
      .groupBy(jobs.status);

    const sourceSplit = await db
      .select({ source: jobs.source, c: count() })
      .from(jobs)
      .groupBy(jobs.source);

    const dueActions = actionRows.filter(
      (a) => !a.done && new Date(a.dueAt).getTime() <= now.getTime() + 3 * 86400000
    );

    return Response.json({
      profile: profile ?? null,
      jobs: jobRows,
      actions: actionRows,
      emails: emailRows,
      log: logRows.reverse(),
      metrics: {
        appliedToday: appliedToday[0]?.c ?? 0,
        appliedWeek: appliedWeek[0]?.c ?? 0,
        replies: replies[0]?.c ?? 0,
        contacted: contacted[0]?.c ?? 0,
        replyRate:
          contacted[0] && contacted[0].c > 0
            ? Math.round(((replies[0]?.c ?? 0) / contacted[0].c) * 100)
            : 0,
        openDue: dueActions.length,
        overdue: actionRows.filter(
          (a) => !a.done && new Date(a.dueAt).getTime() < now.getTime()
        ).length,
        modeSplit,
        statusSplit,
        sourceSplit,
        sourced: jobRows.filter((j) => j.status === "sourced").length,
        total: jobRows.length,
      },
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "state failed" },
      { status: 500 }
    );
  }
}
