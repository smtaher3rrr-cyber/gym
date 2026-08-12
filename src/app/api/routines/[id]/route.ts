import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { routines, routineExercises, exercises } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq, and, asc } from "drizzle-orm";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const routineId = parseInt(id);

  const [routine] = await db.select().from(routines)
    .where(and(eq(routines.id, routineId), eq(routines.userId, session.userId)))
    .limit(1);

  if (!routine) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const exs = await db.select({
    id: routineExercises.id,
    exerciseId: routineExercises.exerciseId,
    orderIndex: routineExercises.orderIndex,
    targetSets: routineExercises.targetSets,
    targetReps: routineExercises.targetReps,
    targetWeight: routineExercises.targetWeight,
    restSeconds: routineExercises.restSeconds,
    notes: routineExercises.notes,
    exerciseName: exercises.name,
    muscleGroup: exercises.muscleGroup,
    equipment: exercises.equipment,
  })
    .from(routineExercises)
    .innerJoin(exercises, eq(routineExercises.exerciseId, exercises.id))
    .where(eq(routineExercises.routineId, routineId))
    .orderBy(asc(routineExercises.orderIndex));

  return NextResponse.json({ ...routine, exercises: exs });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const routineId = parseInt(id);
  const body = await request.json();

  const [routine] = await db.update(routines)
    .set({
      name: body.name,
      description: body.description,
      difficulty: body.difficulty,
      estimatedMinutes: body.estimatedMinutes,
      updatedAt: new Date(),
    })
    .where(and(eq(routines.id, routineId), eq(routines.userId, session.userId)))
    .returning();

  if (!routine) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Replace exercises
  if (body.exercises) {
    await db.delete(routineExercises).where(eq(routineExercises.routineId, routineId));
    if (body.exercises.length > 0) {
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
  }

  return NextResponse.json(routine);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const routineId = parseInt(id);

  await db.delete(routines)
    .where(and(eq(routines.id, routineId), eq(routines.userId, session.userId)));

  return NextResponse.json({ success: true });
}
