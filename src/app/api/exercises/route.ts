import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { exercises } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq, or, isNull } from "drizzle-orm";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const result = await db.select().from(exercises).where(
    or(eq(exercises.isGlobal, true), eq(exercises.createdBy, session.userId))
  ).orderBy(exercises.muscleGroup, exercises.name);

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const [exercise] = await db.insert(exercises).values({
    name: body.name,
    muscleGroup: body.muscleGroup,
    equipment: body.equipment || null,
    description: body.description || null,
    isGlobal: false,
    createdBy: session.userId,
  }).returning();

  return NextResponse.json(exercise);
}
