import { db } from "@/db";
import { profiles, agentLog } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const [existing] = await db.select().from(profiles).limit(1);

    const patch = {
      fullName: String(body.fullName ?? existing?.fullName ?? ""),
      email: String(body.email ?? existing?.email ?? ""),
      phone: body.phone ?? existing?.phone ?? null,
      city: String(body.city ?? existing?.city ?? "Accra, Ghana"),
      cvFilename: body.cvFilename ?? existing?.cvFilename ?? null,
      cvText: body.cvText ?? existing?.cvText ?? null,
      portfolioUrl: body.portfolioUrl ?? existing?.portfolioUrl ?? null,
      headline: body.headline ?? existing?.headline ?? null,
      skills: Array.isArray(body.skills) ? body.skills : (existing?.skills ?? []),
      targetRoles: Array.isArray(body.targetRoles)
        ? body.targetRoles
        : (existing?.targetRoles ?? []),
      workModes: Array.isArray(body.workModes)
        ? body.workModes
        : (existing?.workModes ?? []),
      seniority: String(body.seniority ?? existing?.seniority ?? "Mid-level"),
      salaryGhs: body.salaryGhs ?? existing?.salaryGhs ?? null,
      salaryUsd: body.salaryUsd ?? existing?.salaryUsd ?? null,
      noticePeriod: String(body.noticePeriod ?? existing?.noticePeriod ?? "2 weeks"),
      industries: Array.isArray(body.industries)
        ? body.industries
        : (existing?.industries ?? []),
      updatedAt: new Date(),
    };

    if (existing) {
      await db.update(profiles).set(patch).where(eq(profiles.id, existing.id));
    } else {
      await db.insert(profiles).values(patch);
    }

    if (body.cvFilename && body.cvFilename !== existing?.cvFilename) {
      await db.insert(agentLog).values({
        kind: "note",
        message: `CV parsed · ${body.cvFilename} · ${
          Array.isArray(body.skills) ? body.skills.length : 0
        } skills extracted`,
      });
    }
    if (body.portfolioUrl && body.portfolioUrl !== existing?.portfolioUrl) {
      await db.insert(agentLog).values({
        kind: "note",
        message: `Portfolio indexed · ${String(body.portfolioUrl).replace(/^https?:\/\//, "")}`,
      });
    }

    const [updated] = await db.select().from(profiles).limit(1);
    return Response.json({ profile: updated });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "save failed" },
      { status: 500 }
    );
  }
}
