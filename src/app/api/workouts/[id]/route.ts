import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { workoutSessions, workoutSets, exercises } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq, and, asc } from "drizzle-orm";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const workoutId = parseInt(id);

  const [workout] = await db.select().from(workoutSessions)
    .where(and(eq(workoutSessions.id, workoutId), eq(workoutSessions.userId, session.userId)))
    .limit(1);

  if (!workout) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const sets = await db.select({
    id: workoutSets.id,
    exerciseId: workoutSets.exerciseId,
    setNumber: workoutSets.setNumber,
    reps: workoutSets.reps,
    weight: workoutSets.weight,
    rpe: workoutSets.rpe,
    isWarmup: workoutSets.isWarmup,
    completedAt: workoutSets.completedAt,
    exerciseName: exercises.name,
    muscleGroup: exercises.muscleGroup,
  })
    .from(workoutSets)
    .innerJoin(exercises, eq(workoutSets.exerciseId, exercises.id))
    .where(eq(workoutSets.sessionId, workoutId))
    .orderBy(asc(workoutSets.completedAt));

  return NextResponse.json({ ...workout, sets });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const workoutId = parseInt(id);
  const body = await request.json();

  const updateData: Record<string, unknown> = {};
  if (body.name !== undefined) updateData.name = body.name;
  if (body.notes !== undefined) updateData.notes = body.notes;
  if (body.completedAt !== undefined) updateData.completedAt = body.completedAt ? new Date(body.completedAt) : new Date();
  if (body.durationMinutes !== undefined) updateData.durationMinutes = body.durationMinutes;

  const [workout] = await db.update(workoutSessions)
    .set(updateData)
    .where(and(eq(workoutSessions.id, workoutId), eq(workoutSessions.userId, session.userId)))
    .returning();

  return NextResponse.json(workout);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const workoutId = parseInt(id);

  await db.delete(workoutSessions)
    .where(and(eq(workoutSessions.id, workoutId), eq(workoutSessions.userId, session.userId)));

  return NextResponse.json({ success: true });
}
