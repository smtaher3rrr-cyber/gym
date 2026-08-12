import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { workoutSessions, workoutSets, exercises } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const result = await db.select().from(workoutSessions)
    .where(eq(workoutSessions.userId, session.userId))
    .orderBy(desc(workoutSessions.startedAt));

  // Enrich with set counts
  const enriched = [];
  for (const w of result) {
    const sets = await db.select().from(workoutSets).where(eq(workoutSets.sessionId, w.id));
    const uniqueExercises = new Set(sets.map(s => s.exerciseId));
    enriched.push({
      ...w,
      totalSets: sets.length,
      exerciseCount: uniqueExercises.size,
      totalVolume: sets.reduce((acc, s) => acc + ((s.weight || 0) * (s.reps || 0)), 0),
    });
  }

  return NextResponse.json(enriched);
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const [workout] = await db.insert(workoutSessions).values({
    userId: session.userId,
    routineId: body.routineId || null,
    name: body.name,
    notes: body.notes || null,
  }).returning();

  return NextResponse.json(workout);
}
