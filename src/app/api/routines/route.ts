import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { routines, routineExercises, exercises } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const result = await db.select().from(routines)
    .where(eq(routines.userId, session.userId))
    .orderBy(desc(routines.updatedAt));

  // Get exercise counts for each routine
  const routineIds = result.map(r => r.id);
  const exerciseCounts: Record<number, number> = {};

  for (const rid of routineIds) {
    const exs = await db.select().from(routineExercises).where(eq(routineExercises.routineId, rid));
    exerciseCounts[rid] = exs.length;
  }

  const enriched = result.map(r => ({
    ...r,
    exerciseCount: exerciseCounts[r.id] || 0,
  }));

  return NextResponse.json(enriched);
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const [routine] = await db.insert(routines).values({
    userId: session.userId,
    name: body.name,
    description: body.description || null,
    difficulty: body.difficulty || "intermediate",
    estimatedMinutes: body.estimatedMinutes || null,
  }).returning();

  // Insert routine exercises if provided
  if (body.exercises && body.exercises.length > 0) {
    await db.insert(routineExercises).values(
      body.exercises.map((ex: { exerciseId: number; targetSets?: number; targetReps?: number; targetWeight?: number; restSeconds?: number; notes?: string }, i: number) => ({
        routineId: routine.id,
        exerciseId: ex.exerciseId,
        orderIndex: i,
        targetSets: ex.targetSets || 3,
        targetReps: ex.targetReps || 10,
        targetWeight: ex.targetWeight || null,
        restSeconds: ex.restSeconds || 60,
        notes: ex.notes || null,
      }))
    );
  }

  return NextResponse.json(routine);
}
