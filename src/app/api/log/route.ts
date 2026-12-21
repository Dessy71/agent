import { db } from "@/db";
import { agentLog } from "@/db/schema";
import { desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await db
      .select()
      .from(agentLog)
      .orderBy(desc(agentLog.id))
      .limit(40);
    return Response.json({ log: rows.reverse() });
  } catch {
    return Response.json({ log: [] });
  }
}
