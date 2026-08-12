import { NextResponse } from "next/server";
import { db } from "@/db";
import { workoutSessions, workoutSets, exercises } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq, desc, sql, and, gte } from "drizzle-orm";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Total workouts
  const allWorkouts = await db.select().from(workoutSessions)
    .where(eq(workoutSessions.userId, session.userId));

  // Recent workouts (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const recentWorkouts = allWorkouts.filter(
    w => w.startedAt >= thirtyDaysAgo
  );

  // All sets for the user
  const allSets = [];
  for (const w of allWorkouts) {
    const sets = await db.select({
      id: workoutSets.id,
      reps: workoutSets.reps,
      weight: workoutSets.weight,
      exerciseId: workoutSets.exerciseId,
      completedAt: workoutSets.completedAt,
      muscleGroup: exercises.muscleGroup,
      exerciseName: exercises.name,
      sessionId: workoutSets.sessionId,
    })
      .from(workoutSets)
      .innerJoin(exercises, eq(workoutSets.exerciseId, exercises.id))
      .where(eq(workoutSets.sessionId, w.id));
    allSets.push(...sets);
  }

  // Volume by muscle group
  const muscleGroupVolume: Record<string, number> = {};
  const muscleGroupSets: Record<string, number> = {};
  for (const s of allSets) {
    const mg = s.muscleGroup;
    const vol = (s.weight || 0) * (s.reps || 0);
    muscleGroupVolume[mg] = (muscleGroupVolume[mg] || 0) + vol;
    muscleGroupSets[mg] = (muscleGroupSets[mg] || 0) + 1;
  }

  const muscleGroups = Object.entries(muscleGroupVolume).map(([name, volume]) => ({
    name,
    volume: Math.round(volume),
    sets: muscleGroupSets[name] || 0,
  })).sort((a, b) => b.volume - a.volume);

  // Weekly workout frequency (last 8 weeks)
  const weeklyData = [];
  for (let i = 7; i >= 0; i--) {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - (i * 7 + 6));
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date();
    weekEnd.setDate(weekEnd.getDate() - (i * 7 - 1));
    weekEnd.setHours(0, 0, 0, 0);

    const count = allWorkouts.filter(
      w => w.startedAt >= weekStart && w.startedAt < weekEnd
    ).length;

    const weekLabel = `W${8 - i}`;
    weeklyData.push({ week: weekLabel, workouts: count });
  }

  // Total volume
  const totalVolume = allSets.reduce((acc, s) => acc + ((s.weight || 0) * (s.reps || 0)), 0);

  // Personal records per exercise
  const prMap: Record<number, { name: string; weight: number }> = {};
  for (const s of allSets) {
    if (s.weight && (!prMap[s.exerciseId] || s.weight > prMap[s.exerciseId].weight)) {
      prMap[s.exerciseId] = { name: s.exerciseName, weight: s.weight };
    }
  }
  const personalRecords = Object.values(prMap).sort((a, b) => b.weight - a.weight).slice(0, 5);

  // Streak calculation
  const workoutDates = [...new Set(allWorkouts.map(w => w.startedAt.toISOString().slice(0, 10)))].sort().reverse();
  let streak = 0;
  const today = new Date().toISOString().slice(0, 10);
  for (let i = 0; i < workoutDates.length; i++) {
    const expected = new Date();
    expected.setDate(expected.getDate() - i);
    const expectedDate = expected.toISOString().slice(0, 10);
    if (workoutDates.includes(expectedDate)) {
      streak++;
    } else if (i === 0) {
      continue; // Skip if no workout today yet
    } else {
      break;
    }
  }

  return NextResponse.json({
    totalWorkouts: allWorkouts.length,
    recentWorkouts: recentWorkouts.length,
    totalSets: allSets.length,
    totalVolume: Math.round(totalVolume),
    streak,
    muscleGroups,
    weeklyData,
    personalRecords,
  });
}
