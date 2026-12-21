import { db } from "@/db";
import { actions, agentLog } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { id, done } = await req.json();
    if (!id) return Response.json({ error: "bad payload" }, { status: 400 });

    await db
      .update(actions)
      .set({ done: Boolean(done) })
      .where(eq(actions.id, Number(id)));

    if (done) {
      const [a] = await db.select().from(actions).where(eq(actions.id, Number(id)));
      if (a) {
        await db.insert(agentLog).values({
          kind: "note",
          message: `Cleared · ${a.company} · ${a.label}`,
        });
      }
    }

    const rows = await db.select().from(actions);
    return Response.json({ actions: rows });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "action failed" },
      { status: 500 }
    );
  }
}
