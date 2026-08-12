import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, exercises, routines, routineExercises, workoutSessions, workoutSets } from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { eq } from "drizzle-orm";

export async function POST() {
  try {
    // Check if already seeded
    const existingUsers = await db.select().from(users).limit(1);
    if (existingUsers.length > 0) {
      return NextResponse.json({ message: "Already seeded" });
    }

    // Create demo users
    const hash = await hashPassword("demo123");
    const [demoUser] = await db.insert(users).values({
      email: "demo@gym.com",
      name: "Alex Rivera",
      passwordHash: hash,
      role: "user",
    }).returning();

    const [trainerUser] = await db.insert(users).values({
      email: "trainer@gym.com",
      name: "Coach Sarah",
      passwordHash: hash,
      role: "trainer",
    }).returning();

    // Create exercises
    const exerciseData = [
      { name: "Barbell Bench Press", muscleGroup: "Chest", equipment: "Barbell" },
      { name: "Incline Dumbbell Press", muscleGroup: "Chest", equipment: "Dumbbells" },
      { name: "Cable Flyes", muscleGroup: "Chest", equipment: "Cable Machine" },
      { name: "Push-ups", muscleGroup: "Chest", equipment: "Bodyweight" },
      { name: "Barbell Back Squat", muscleGroup: "Legs", equipment: "Barbell" },
      { name: "Romanian Deadlift", muscleGroup: "Legs", equipment: "Barbell" },
      { name: "Leg Press", muscleGroup: "Legs", equipment: "Machine" },
      { name: "Walking Lunges", muscleGroup: "Legs", equipment: "Dumbbells" },
      { name: "Leg Curl", muscleGroup: "Legs", equipment: "Machine" },
      { name: "Calf Raises", muscleGroup: "Legs", equipment: "Machine" },
      { name: "Pull-ups", muscleGroup: "Back", equipment: "Bodyweight" },
      { name: "Barbell Row", muscleGroup: "Back", equipment: "Barbell" },
      { name: "Lat Pulldown", muscleGroup: "Back", equipment: "Cable Machine" },
      { name: "Seated Cable Row", muscleGroup: "Back", equipment: "Cable Machine" },
      { name: "Face Pulls", muscleGroup: "Back", equipment: "Cable Machine" },
      { name: "Overhead Press", muscleGroup: "Shoulders", equipment: "Barbell" },
      { name: "Lateral Raises", muscleGroup: "Shoulders", equipment: "Dumbbells" },
      { name: "Front Raises", muscleGroup: "Shoulders", equipment: "Dumbbells" },
      { name: "Rear Delt Flyes", muscleGroup: "Shoulders", equipment: "Dumbbells" },
      { name: "Barbell Curl", muscleGroup: "Arms", equipment: "Barbell" },
      { name: "Hammer Curls", muscleGroup: "Arms", equipment: "Dumbbells" },
      { name: "Tricep Pushdowns", muscleGroup: "Arms", equipment: "Cable Machine" },
      { name: "Skull Crushers", muscleGroup: "Arms", equipment: "EZ Bar" },
      { name: "Dips", muscleGroup: "Arms", equipment: "Bodyweight" },
      { name: "Deadlift", muscleGroup: "Back", equipment: "Barbell" },
      { name: "Plank", muscleGroup: "Core", equipment: "Bodyweight" },
      { name: "Cable Crunches", muscleGroup: "Core", equipment: "Cable Machine" },
      { name: "Hanging Leg Raises", muscleGroup: "Core", equipment: "Bodyweight" },
      { name: "Russian Twists", muscleGroup: "Core", equipment: "Bodyweight" },
      { name: "Ab Wheel Rollout", muscleGroup: "Core", equipment: "Ab Wheel" },
    ];

    const insertedExercises = await db.insert(exercises).values(
      exerciseData.map(e => ({ ...e, isGlobal: true }))
    ).returning();

    const getExId = (name: string) => insertedExercises.find(e => e.name === name)!.id;

    // Create routines
    const [pushDay] = await db.insert(routines).values({
      userId: demoUser.id,
      name: "Push Day",
      description: "Chest, shoulders and triceps focused workout",
      difficulty: "intermediate",
      estimatedMinutes: 60,
    }).returning();

    await db.insert(routineExercises).values([
      { routineId: pushDay.id, exerciseId: getExId("Barbell Bench Press"), orderIndex: 0, targetSets: 4, targetReps: 8, targetWeight: 185, restSeconds: 120 },
      { routineId: pushDay.id, exerciseId: getExId("Incline Dumbbell Press"), orderIndex: 1, targetSets: 3, targetReps: 10, targetWeight: 70, restSeconds: 90 },
      { routineId: pushDay.id, exerciseId: getExId("Overhead Press"), orderIndex: 2, targetSets: 3, targetReps: 8, targetWeight: 115, restSeconds: 90 },
      { routineId: pushDay.id, exerciseId: getExId("Lateral Raises"), orderIndex: 3, targetSets: 3, targetReps: 15, targetWeight: 20, restSeconds: 60 },
      { routineId: pushDay.id, exerciseId: getExId("Tricep Pushdowns"), orderIndex: 4, targetSets: 3, targetReps: 12, targetWeight: 50, restSeconds: 60 },
      { routineId: pushDay.id, exerciseId: getExId("Cable Flyes"), orderIndex: 5, targetSets: 3, targetReps: 12, targetWeight: 30, restSeconds: 60 },
    ]);

    const [pullDay] = await db.insert(routines).values({
      userId: demoUser.id,
      name: "Pull Day",
      description: "Back and biceps focused workout",
      difficulty: "intermediate",
      estimatedMinutes: 55,
    }).returning();

    await db.insert(routineExercises).values([
      { routineId: pullDay.id, exerciseId: getExId("Deadlift"), orderIndex: 0, targetSets: 4, targetReps: 5, targetWeight: 315, restSeconds: 180 },
      { routineId: pullDay.id, exerciseId: getExId("Pull-ups"), orderIndex: 1, targetSets: 4, targetReps: 8, restSeconds: 90 },
      { routineId: pullDay.id, exerciseId: getExId("Barbell Row"), orderIndex: 2, targetSets: 3, targetReps: 8, targetWeight: 185, restSeconds: 90 },
      { routineId: pullDay.id, exerciseId: getExId("Lat Pulldown"), orderIndex: 3, targetSets: 3, targetReps: 10, targetWeight: 130, restSeconds: 60 },
      { routineId: pullDay.id, exerciseId: getExId("Face Pulls"), orderIndex: 4, targetSets: 3, targetReps: 15, targetWeight: 40, restSeconds: 60 },
      { routineId: pullDay.id, exerciseId: getExId("Barbell Curl"), orderIndex: 5, targetSets: 3, targetReps: 10, targetWeight: 65, restSeconds: 60 },
    ]);

    const [legDay] = await db.insert(routines).values({
      userId: demoUser.id,
      name: "Leg Day",
      description: "Full lower body workout with compound and isolation",
      difficulty: "advanced",
      estimatedMinutes: 70,
    }).returning();

    await db.insert(routineExercises).values([
      { routineId: legDay.id, exerciseId: getExId("Barbell Back Squat"), orderIndex: 0, targetSets: 5, targetReps: 5, targetWeight: 275, restSeconds: 180 },
      { routineId: legDay.id, exerciseId: getExId("Romanian Deadlift"), orderIndex: 1, targetSets: 3, targetReps: 10, targetWeight: 205, restSeconds: 120 },
      { routineId: legDay.id, exerciseId: getExId("Leg Press"), orderIndex: 2, targetSets: 3, targetReps: 12, targetWeight: 400, restSeconds: 90 },
      { routineId: legDay.id, exerciseId: getExId("Walking Lunges"), orderIndex: 3, targetSets: 3, targetReps: 12, targetWeight: 50, restSeconds: 60 },
      { routineId: legDay.id, exerciseId: getExId("Leg Curl"), orderIndex: 4, targetSets: 3, targetReps: 12, targetWeight: 90, restSeconds: 60 },
      { routineId: legDay.id, exerciseId: getExId("Calf Raises"), orderIndex: 5, targetSets: 4, targetReps: 15, targetWeight: 180, restSeconds: 45 },
    ]);

    const [coreDay] = await db.insert(routines).values({
      userId: demoUser.id,
      name: "Core & Abs",
      description: "Core stability and strength",
      difficulty: "beginner",
      estimatedMinutes: 30,
    }).returning();

    await db.insert(routineExercises).values([
      { routineId: coreDay.id, exerciseId: getExId("Plank"), orderIndex: 0, targetSets: 3, targetReps: 1, restSeconds: 60, notes: "Hold for 60 seconds" },
      { routineId: coreDay.id, exerciseId: getExId("Cable Crunches"), orderIndex: 1, targetSets: 3, targetReps: 15, targetWeight: 70, restSeconds: 45 },
      { routineId: coreDay.id, exerciseId: getExId("Hanging Leg Raises"), orderIndex: 2, targetSets: 3, targetReps: 12, restSeconds: 60 },
      { routineId: coreDay.id, exerciseId: getExId("Russian Twists"), orderIndex: 3, targetSets: 3, targetReps: 20, restSeconds: 45 },
    ]);

    // Create workout sessions with realistic data over past weeks
    const createSession = async (name: string, daysAgo: number, exerciseSets: { exerciseId: number; sets: { reps: number; weight: number }[] }[]) => {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - daysAgo);
      startDate.setHours(7 + Math.floor(Math.random() * 10), Math.floor(Math.random() * 60));

      const duration = 40 + Math.floor(Math.random() * 35);
      const endDate = new Date(startDate);
      endDate.setMinutes(endDate.getMinutes() + duration);

      const [session] = await db.insert(workoutSessions).values({
        userId: demoUser.id,
        name,
        startedAt: startDate,
        completedAt: endDate,
        durationMinutes: duration,
      }).returning();

      const allSets = [];
      for (const ex of exerciseSets) {
        for (let i = 0; i < ex.sets.length; i++) {
          allSets.push({
            sessionId: session.id,
            exerciseId: ex.exerciseId,
            setNumber: i + 1,
            reps: ex.sets[i].reps,
            weight: ex.sets[i].weight,
            rpe: 6 + Math.floor(Math.random() * 4),
          });
        }
      }

      if (allSets.length > 0) {
        await db.insert(workoutSets).values(allSets);
      }

      return session;
    };

    // Create ~12 workout sessions spread over the past 4 weeks
    await createSession("Push Day", 1, [
      { exerciseId: getExId("Barbell Bench Press"), sets: [{ reps: 8, weight: 185 }, { reps: 8, weight: 185 }, { reps: 7, weight: 185 }, { reps: 6, weight: 185 }] },
      { exerciseId: getExId("Incline Dumbbell Press"), sets: [{ reps: 10, weight: 70 }, { reps: 9, weight: 70 }, { reps: 8, weight: 70 }] },
      { exerciseId: getExId("Overhead Press"), sets: [{ reps: 8, weight: 115 }, { reps: 7, weight: 115 }, { reps: 6, weight: 115 }] },
      { exerciseId: getExId("Lateral Raises"), sets: [{ reps: 15, weight: 20 }, { reps: 14, weight: 20 }, { reps: 12, weight: 20 }] },
      { exerciseId: getExId("Tricep Pushdowns"), sets: [{ reps: 12, weight: 50 }, { reps: 11, weight: 50 }, { reps: 10, weight: 50 }] },
    ]);

    await createSession("Pull Day", 2, [
      { exerciseId: getExId("Deadlift"), sets: [{ reps: 5, weight: 315 }, { reps: 5, weight: 315 }, { reps: 4, weight: 315 }, { reps: 3, weight: 315 }] },
      { exerciseId: getExId("Pull-ups"), sets: [{ reps: 8, weight: 0 }, { reps: 7, weight: 0 }, { reps: 6, weight: 0 }] },
      { exerciseId: getExId("Barbell Row"), sets: [{ reps: 8, weight: 185 }, { reps: 8, weight: 185 }, { reps: 7, weight: 185 }] },
      { exerciseId: getExId("Barbell Curl"), sets: [{ reps: 10, weight: 65 }, { reps: 9, weight: 65 }, { reps: 8, weight: 65 }] },
    ]);

    await createSession("Leg Day", 4, [
      { exerciseId: getExId("Barbell Back Squat"), sets: [{ reps: 5, weight: 275 }, { reps: 5, weight: 275 }, { reps: 5, weight: 275 }, { reps: 4, weight: 275 }, { reps: 3, weight: 275 }] },
      { exerciseId: getExId("Romanian Deadlift"), sets: [{ reps: 10, weight: 205 }, { reps: 10, weight: 205 }, { reps: 9, weight: 205 }] },
      { exerciseId: getExId("Leg Press"), sets: [{ reps: 12, weight: 400 }, { reps: 11, weight: 400 }, { reps: 10, weight: 400 }] },
      { exerciseId: getExId("Calf Raises"), sets: [{ reps: 15, weight: 180 }, { reps: 15, weight: 180 }, { reps: 14, weight: 180 }, { reps: 12, weight: 180 }] },
    ]);

    await createSession("Push Day", 6, [
      { exerciseId: getExId("Barbell Bench Press"), sets: [{ reps: 8, weight: 180 }, { reps: 8, weight: 180 }, { reps: 7, weight: 180 }, { reps: 6, weight: 180 }] },
      { exerciseId: getExId("Incline Dumbbell Press"), sets: [{ reps: 10, weight: 65 }, { reps: 9, weight: 65 }, { reps: 8, weight: 65 }] },
      { exerciseId: getExId("Overhead Press"), sets: [{ reps: 8, weight: 110 }, { reps: 7, weight: 110 }, { reps: 6, weight: 110 }] },
      { exerciseId: getExId("Cable Flyes"), sets: [{ reps: 12, weight: 30 }, { reps: 11, weight: 30 }, { reps: 10, weight: 30 }] },
    ]);

    await createSession("Pull Day", 8, [
      { exerciseId: getExId("Deadlift"), sets: [{ reps: 5, weight: 305 }, { reps: 5, weight: 305 }, { reps: 4, weight: 305 }] },
      { exerciseId: getExId("Pull-ups"), sets: [{ reps: 7, weight: 0 }, { reps: 6, weight: 0 }, { reps: 5, weight: 0 }] },
      { exerciseId: getExId("Seated Cable Row"), sets: [{ reps: 10, weight: 150 }, { reps: 10, weight: 150 }, { reps: 9, weight: 150 }] },
      { exerciseId: getExId("Face Pulls"), sets: [{ reps: 15, weight: 40 }, { reps: 15, weight: 40 }, { reps: 14, weight: 40 }] },
      { exerciseId: getExId("Hammer Curls"), sets: [{ reps: 10, weight: 35 }, { reps: 9, weight: 35 }, { reps: 8, weight: 35 }] },
    ]);

    await createSession("Leg Day", 10, [
      { exerciseId: getExId("Barbell Back Squat"), sets: [{ reps: 5, weight: 265 }, { reps: 5, weight: 265 }, { reps: 5, weight: 265 }, { reps: 4, weight: 265 }] },
      { exerciseId: getExId("Walking Lunges"), sets: [{ reps: 12, weight: 50 }, { reps: 12, weight: 50 }, { reps: 10, weight: 50 }] },
      { exerciseId: getExId("Leg Curl"), sets: [{ reps: 12, weight: 90 }, { reps: 11, weight: 90 }, { reps: 10, weight: 90 }] },
      { exerciseId: getExId("Calf Raises"), sets: [{ reps: 15, weight: 170 }, { reps: 15, weight: 170 }, { reps: 14, weight: 170 }] },
    ]);

    await createSession("Push Day", 13, [
      { exerciseId: getExId("Barbell Bench Press"), sets: [{ reps: 8, weight: 175 }, { reps: 8, weight: 175 }, { reps: 7, weight: 175 }] },
      { exerciseId: getExId("Overhead Press"), sets: [{ reps: 8, weight: 105 }, { reps: 7, weight: 105 }, { reps: 6, weight: 105 }] },
      { exerciseId: getExId("Lateral Raises"), sets: [{ reps: 15, weight: 17.5 }, { reps: 14, weight: 17.5 }, { reps: 12, weight: 17.5 }] },
      { exerciseId: getExId("Dips"), sets: [{ reps: 12, weight: 0 }, { reps: 10, weight: 0 }, { reps: 9, weight: 0 }] },
    ]);

    await createSession("Pull Day", 15, [
      { exerciseId: getExId("Deadlift"), sets: [{ reps: 5, weight: 295 }, { reps: 5, weight: 295 }, { reps: 4, weight: 295 }] },
      { exerciseId: getExId("Lat Pulldown"), sets: [{ reps: 10, weight: 130 }, { reps: 10, weight: 130 }, { reps: 9, weight: 130 }] },
      { exerciseId: getExId("Barbell Row"), sets: [{ reps: 8, weight: 175 }, { reps: 7, weight: 175 }, { reps: 7, weight: 175 }] },
      { exerciseId: getExId("Barbell Curl"), sets: [{ reps: 10, weight: 60 }, { reps: 9, weight: 60 }, { reps: 8, weight: 60 }] },
    ]);

    await createSession("Core & Abs", 16, [
      { exerciseId: getExId("Cable Crunches"), sets: [{ reps: 15, weight: 70 }, { reps: 15, weight: 70 }, { reps: 14, weight: 70 }] },
      { exerciseId: getExId("Hanging Leg Raises"), sets: [{ reps: 12, weight: 0 }, { reps: 10, weight: 0 }, { reps: 8, weight: 0 }] },
      { exerciseId: getExId("Russian Twists"), sets: [{ reps: 20, weight: 25 }, { reps: 18, weight: 25 }, { reps: 16, weight: 25 }] },
    ]);

    await createSession("Leg Day", 18, [
      { exerciseId: getExId("Barbell Back Squat"), sets: [{ reps: 5, weight: 255 }, { reps: 5, weight: 255 }, { reps: 5, weight: 255 }, { reps: 4, weight: 255 }] },
      { exerciseId: getExId("Romanian Deadlift"), sets: [{ reps: 10, weight: 195 }, { reps: 10, weight: 195 }, { reps: 9, weight: 195 }] },
      { exerciseId: getExId("Leg Press"), sets: [{ reps: 12, weight: 380 }, { reps: 11, weight: 380 }, { reps: 10, weight: 380 }] },
    ]);

    await createSession("Push Day", 20, [
      { exerciseId: getExId("Barbell Bench Press"), sets: [{ reps: 8, weight: 170 }, { reps: 7, weight: 170 }, { reps: 6, weight: 170 }] },
      { exerciseId: getExId("Incline Dumbbell Press"), sets: [{ reps: 10, weight: 60 }, { reps: 9, weight: 60 }, { reps: 8, weight: 60 }] },
      { exerciseId: getExId("Skull Crushers"), sets: [{ reps: 10, weight: 55 }, { reps: 9, weight: 55 }, { reps: 8, weight: 55 }] },
      { exerciseId: getExId("Push-ups"), sets: [{ reps: 20, weight: 0 }, { reps: 18, weight: 0 }, { reps: 15, weight: 0 }] },
    ]);

    await createSession("Pull Day", 22, [
      { exerciseId: getExId("Deadlift"), sets: [{ reps: 5, weight: 285 }, { reps: 5, weight: 285 }, { reps: 4, weight: 285 }] },
      { exerciseId: getExId("Pull-ups"), sets: [{ reps: 6, weight: 0 }, { reps: 5, weight: 0 }, { reps: 5, weight: 0 }] },
      { exerciseId: getExId("Barbell Row"), sets: [{ reps: 8, weight: 165 }, { reps: 7, weight: 165 }, { reps: 6, weight: 165 }] },
      { exerciseId: getExId("Face Pulls"), sets: [{ reps: 15, weight: 35 }, { reps: 15, weight: 35 }, { reps: 13, weight: 35 }] },
    ]);

    return NextResponse.json({ message: "Seeded successfully" });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json({ error: "Seed failed", details: String(error) }, { status: 500 });
  }
}
