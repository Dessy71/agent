import { db } from "@/db";
import { emails, profiles, agentLog } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { compose, type Tone } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const company = String(body.company ?? "").trim();
    const role = String(body.role ?? "the open role").trim();
    const tone = (["warm", "direct", "story"].includes(body.tone)
      ? body.tone
      : "warm") as Tone;

    if (!company) {
      return Response.json({ error: "Pick a brand first" }, { status: 400 });
    }

    const [profile] = await db.select().from(profiles).limit(1);
    const draft = compose({
      company,
      role,
      tone,
      candidateName: profile?.fullName ?? "Kofi",
      portfolioUrl: profile?.portfolioUrl ?? undefined,
    });

    const [saved] = await db
      .insert(emails)
      .values({
        company,
        jobId: body.jobId ? Number(body.jobId) : null,
        recipient: draft.recipient,
        role,
        tone,
        subject: draft.subject,
        body: draft.body,
        hook: draft.hook,
        channel: draft.channel,
        status: "draft",
      })
      .returning();

    await db.insert(agentLog).values({
      kind: "mail",
      message: `Draft written · ${company} · ${tone}-led · ${draft.subject.slice(0, 42)}…`,
    });

    const rows = await db.select().from(emails).orderBy(desc(emails.id)).limit(6);
    return Response.json({ draft: saved, emails: rows });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "compose failed" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const { id, status } = await req.json();
    await db
      .update(emails)
      .set({ status })
      .where(eq(emails.id, Number(id)));
    const rows = await db.select().from(emails).orderBy(desc(emails.id)).limit(6);
    if (status === "sent") {
      await db.insert(agentLog).values({
        kind: "mail",
        message: `Sent · ${rows.find((r) => r.id === Number(id))?.company ?? ""} · awaiting reply`,
      });
    }
    return Response.json({ emails: rows });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "update failed" },
      { status: 500 }
    );
  }
}
