import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { workoutSets, workoutSessions } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq, and } from "drizzle-orm";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const workoutId = parseInt(id);

  // Verify ownership
  const [workout] = await db.select().from(workoutSessions)
    .where(and(eq(workoutSessions.id, workoutId), eq(workoutSessions.userId, session.userId)))
    .limit(1);

  if (!workout) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await request.json();

  const [set] = await db.insert(workoutSets).values({
    sessionId: workoutId,
    exerciseId: body.exerciseId,
    setNumber: body.setNumber,
    reps: body.reps,
    weight: body.weight,
    rpe: body.rpe || null,
    isWarmup: body.isWarmup || false,
  }).returning();

  return NextResponse.json(set);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const workoutId = parseInt(id);
  const { searchParams } = new URL(request.url);
  const setId = searchParams.get("setId");

  if (!setId) return NextResponse.json({ error: "Missing setId" }, { status: 400 });

  await db.delete(workoutSets).where(
    and(eq(workoutSets.id, parseInt(setId)), eq(workoutSets.sessionId, workoutId))
  );

  return NextResponse.json({ success: true });
}
