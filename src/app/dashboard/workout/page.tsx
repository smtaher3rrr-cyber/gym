"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Play,
  Square,
  Timer,
  Plus,
  Check,
  Dumbbell,
  Clock,
  Trash2,
  ChevronRight,
  Search,
  X,
  Pause,
  RotateCcw,
  AlertCircle,
} from "lucide-react";

type Exercise = {
  id: number;
  name: string;
  muscleGroup: string;
  equipment: string | null;
};

type WorkoutSet = {
  id?: number;
  exerciseId: number;
  exerciseName: string;
  setNumber: number;
  reps: number;
  weight: number;
  rpe?: number;
  isWarmup?: boolean;
  saved?: boolean;
};

type Workout = {
  id: number;
  name: string;
  startedAt: string;
  completedAt: string | null;
  durationMinutes: number | null;
  totalSets: number;
  exerciseCount: number;
  totalVolume: number;
};

type RoutineDetail = {
  id: number;
  name: string;
  exercises: {
    exerciseId: number;
    exerciseName: string;
    muscleGroup: string;
    targetSets: number;
    targetReps: number;
    targetWeight: number | null;
    restSeconds: number;
  }[];
};

export default function WorkoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const routineId = searchParams.get("routineId");

  const [mode, setMode] = useState<"list" | "active">("list");
  const [pastWorkouts, setPastWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  // Active workout state
  const [activeWorkoutId, setActiveWorkoutId] = useState<number | null>(null);
  const [workoutName, setWorkoutName] = useState("");
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [sets, setSets] = useState<WorkoutSet[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [searchExercise, setSearchExercise] = useState("");
  const [currentExerciseId, setCurrentExerciseId] = useState<number | null>(null);

  // Rest timer
  const [restTime, setRestTime] = useState(0);
  const [restTarget, setRestTarget] = useState(60);
  const [restActive, setRestActive] = useState(false);

  // New set form
  const [newReps, setNewReps] = useState<number>(10);
  const [newWeight, setNewWeight] = useState<number>(0);

  useEffect(() => {
    Promise.all([
      fetch("/api/workouts").then(r => r.json()),
      fetch("/api/exercises").then(r => r.json()),
    ]).then(([workouts, exs]) => {
      setPastWorkouts(workouts);
      setExercises(exs);
      setLoading(false);
    });
  }, []);

  // Auto-start from routine
  useEffect(() => {
    if (routineId && exercises.length > 0 && mode === "list") {
      fetch(`/api/routines/${routineId}`).then(r => r.json()).then((routine: RoutineDetail) => {
        startWorkout(routine.name, routine.exercises);
      });
    }
  }, [routineId, exercises.length]);

  // Elapsed timer
  useEffect(() => {
    if (mode !== "active" || !startTime) return;
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime.getTime()) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [mode, startTime]);

  // Rest timer
  useEffect(() => {
    if (!restActive) return;
    const interval = setInterval(() => {
      setRestTime(prev => {
        if (prev >= restTarget) {
          setRestActive(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [restActive, restTarget]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) return `${hrs}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const startWorkout = async (name?: string, routineExercises?: RoutineDetail["exercises"]) => {
    const wName = name || "Quick Workout";
    setWorkoutName(wName);

    const res = await fetch("/api/workouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: wName,
        routineId: routineId ? parseInt(routineId) : null,
      }),
    });
    const workout = await res.json();
    setActiveWorkoutId(workout.id);
    setStartTime(new Date(workout.startedAt));
    setMode("active");

    // Pre-populate sets from routine
    if (routineExercises) {
      const preSets: WorkoutSet[] = [];
      for (const ex of routineExercises) {
        for (let i = 0; i < (ex.targetSets || 3); i++) {
          preSets.push({
            exerciseId: ex.exerciseId,
            exerciseName: ex.exerciseName,
            setNumber: i + 1,
            reps: ex.targetReps || 10,
            weight: ex.targetWeight || 0,
            saved: false,
          });
        }
      }
      setSets(preSets);
      if (routineExercises.length > 0) {
        setCurrentExerciseId(routineExercises[0].exerciseId);
        setNewReps(routineExercises[0].targetReps || 10);
        setNewWeight(routineExercises[0].targetWeight || 0);
        setRestTarget(routineExercises[0].restSeconds || 60);
      }
    }
  };

  const logSet = async (set: WorkoutSet) => {
    if (!activeWorkoutId) return;

    const res = await fetch(`/api/workouts/${activeWorkoutId}/sets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exerciseId: set.exerciseId,
        setNumber: set.setNumber,
        reps: set.reps,
        weight: set.weight,
        rpe: set.rpe,
      }),
    });

    const savedSet = await res.json();

    // Mark set as saved
    setSets(prev => prev.map(s =>
      s === set ? { ...s, id: savedSet.id, saved: true } : s
    ));

    // Start rest timer
    setRestTime(0);
    setRestActive(true);
  };

  const addQuickSet = async () => {
    if (!currentExerciseId || !activeWorkoutId) return;

    const exerciseSets = sets.filter(s => s.exerciseId === currentExerciseId);
    const setNumber = exerciseSets.length + 1;
    const exName = exercises.find(e => e.id === currentExerciseId)?.name || "";

    const newSet: WorkoutSet = {
      exerciseId: currentExerciseId,
      exerciseName: exName,
      setNumber,
      reps: newReps,
      weight: newWeight,
      saved: false,
    };

    setSets(prev => [...prev, newSet]);

    // Auto-save
    const res = await fetch(`/api/workouts/${activeWorkoutId}/sets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exerciseId: currentExerciseId,
        setNumber,
        reps: newReps,
        weight: newWeight,
      }),
    });

    const savedSet = await res.json();
    setSets(prev => prev.map(s =>
      s === newSet ? { ...s, id: savedSet.id, saved: true } : s
    ));

    setRestTime(0);
    setRestActive(true);
  };

  const finishWorkout = async () => {
    if (!activeWorkoutId) return;

    // Save any unsaved sets first
    for (const set of sets.filter(s => !s.saved)) {
      await logSet(set);
    }

    const durationMinutes = Math.floor(elapsed / 60);
    await fetch(`/api/workouts/${activeWorkoutId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        completedAt: new Date().toISOString(),
        durationMinutes,
      }),
    });

    setMode("list");
    setActiveWorkoutId(null);
    setSets([]);
    setRestActive(false);

    // Refresh list
    const res = await fetch("/api/workouts");
    setPastWorkouts(await res.json());
  };

  const selectExercise = (ex: Exercise) => {
    setCurrentExerciseId(ex.id);
    const lastSet = sets.filter(s => s.exerciseId === ex.id).pop();
    if (lastSet) {
      setNewReps(lastSet.reps);
      setNewWeight(lastSet.weight);
    } else {
      setNewReps(10);
      setNewWeight(0);
    }
    setShowExercisePicker(false);
    setSearchExercise("");
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";
    if (diff < 7) return `${diff} days ago`;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const formatVolume = (vol: number) => {
    if (vol >= 1000) return `${(vol / 1000).toFixed(1)}K`;
    return vol.toString();
  };

  // Group sets by exercise for display
  const exerciseGroups = sets.reduce((acc, set) => {
    if (!acc[set.exerciseId]) {
      acc[set.exerciseId] = { name: set.exerciseName, sets: [] };
    }
    acc[set.exerciseId].sets.push(set);
    return acc;
  }, {} as Record<number, { name: string; sets: WorkoutSet[] }>);

  const filteredExercises = exercises.filter(ex =>
    ex.name.toLowerCase().includes(searchExercise.toLowerCase()) ||
    ex.muscleGroup.toLowerCase().includes(searchExercise.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-slate-800 rounded-lg animate-pulse" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-slate-900 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  // ACTIVE WORKOUT VIEW
  if (mode === "active") {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
        {/* Header with timer */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-white">{workoutName}</h1>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse" />
                <span className="text-sm text-success-400">Active Workout</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-mono font-bold text-white">{formatTime(elapsed)}</p>
              <p className="text-xs text-slate-500">duration</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 bg-slate-800 rounded-xl px-4 py-2.5 text-center">
              <p className="text-lg font-bold text-white">{sets.filter(s => s.saved).length}</p>
              <p className="text-xs text-slate-500">Sets Done</p>
            </div>
            <div className="flex-1 bg-slate-800 rounded-xl px-4 py-2.5 text-center">
              <p className="text-lg font-bold text-white">{Object.keys(exerciseGroups).length}</p>
              <p className="text-xs text-slate-500">Exercises</p>
            </div>
            <div className="flex-1 bg-slate-800 rounded-xl px-4 py-2.5 text-center">
              <p className="text-lg font-bold text-white">
                {formatVolume(sets.filter(s => s.saved).reduce((a, s) => a + s.reps * s.weight, 0))}
              </p>
              <p className="text-xs text-slate-500">Volume</p>
            </div>
          </div>
        </div>

        {/* Rest timer */}
        {restActive && (
          <div className="bg-brand-600/20 border border-brand-500/30 rounded-2xl p-6 text-center animate-slide-in">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Timer className="w-5 h-5 text-brand-400" />
              <span className="text-sm font-medium text-brand-300">Rest Timer</span>
            </div>
            <p className="text-5xl font-mono font-bold text-white mb-2">
              {formatTime(restTarget - restTime)}
            </p>
            <div className="w-full bg-slate-700 rounded-full h-2 mb-4">
              <div
                className="bg-brand-500 h-2 rounded-full transition-all duration-1000"
                style={{ width: `${Math.min((restTime / restTarget) * 100, 100)}%` }}
              />
            </div>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setRestActive(false)}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg transition"
              >
                Skip
              </button>
              <button
                onClick={() => { setRestTime(0); }}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Quick set logger */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white">Log Set</h3>
            <button
              onClick={() => setShowExercisePicker(true)}
              className="text-sm text-brand-400 hover:text-brand-300 transition"
            >
              Change Exercise
            </button>
          </div>

          {currentExerciseId ? (
            <>
              <div className="bg-slate-800 rounded-xl p-3 mb-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-600/20 rounded-lg flex items-center justify-center">
                  <Dumbbell className="w-5 h-5 text-brand-400" />
                </div>
                <div>
                  <p className="font-medium text-white">{exercises.find(e => e.id === currentExerciseId)?.name}</p>
                  <p className="text-xs text-slate-500">{exercises.find(e => e.id === currentExerciseId)?.muscleGroup}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Weight (lbs)</label>
                  <input
                    type="number"
                    value={newWeight}
                    onChange={(e) => setNewWeight(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white text-center text-lg font-bold focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                    step={2.5}
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Reps</label>
                  <input
                    type="number"
                    value={newReps}
                    onChange={(e) => setNewReps(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white text-center text-lg font-bold focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Rest (s)</label>
                  <input
                    type="number"
                    value={restTarget}
                    onChange={(e) => setRestTarget(parseInt(e.target.value) || 60)}
                    className="w-full px-3 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white text-center text-lg font-bold focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                    step={15}
                  />
                </div>
              </div>

              <button
                onClick={addQuickSet}
                className="w-full py-3.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" />
                Log Set #{(sets.filter(s => s.exerciseId === currentExerciseId).length) + 1}
              </button>
            </>
          ) : (
            <button
              onClick={() => setShowExercisePicker(true)}
              className="w-full py-8 border-2 border-dashed border-slate-700 rounded-xl text-slate-400 hover:text-white hover:border-brand-500 transition flex flex-col items-center gap-2"
            >
              <Plus className="w-8 h-8" />
              <span>Select an exercise to start</span>
            </button>
          )}
        </div>

        {/* Logged sets */}
        {Object.keys(exerciseGroups).length > 0 && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Logged Sets</h3>
            <div className="space-y-4">
              {Object.entries(exerciseGroups).map(([exIdStr, group]) => {
                const exId = parseInt(exIdStr);
                return (
                  <div key={exId} className="space-y-2">
                    <button
                      onClick={() => {
                        setCurrentExerciseId(exId);
                        const lastSet = group.sets[group.sets.length - 1];
                        if (lastSet) {
                          setNewReps(lastSet.reps);
                          setNewWeight(lastSet.weight);
                        }
                      }}
                      className="text-sm font-semibold text-brand-400 hover:text-brand-300 transition"
                    >
                      {group.name}
                    </button>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {group.sets.map((set, i) => (
                        <div
                          key={i}
                          className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm ${
                            set.saved
                              ? "bg-success-500/10 border border-success-500/20"
                              : "bg-slate-800 border border-slate-700"
                          }`}
                        >
                          <span className="text-slate-400">Set {set.setNumber}</span>
                          <div className="flex items-center gap-3">
                            <span className="font-medium text-white">{set.weight} lbs</span>
                            <span className="text-slate-500">×</span>
                            <span className="font-medium text-white">{set.reps} reps</span>
                            {set.saved && <Check className="w-4 h-4 text-success-400" />}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Finish */}
        <button
          onClick={finishWorkout}
          className="w-full py-4 bg-danger-600 hover:bg-danger-500 text-white font-bold rounded-2xl transition flex items-center justify-center gap-2 text-lg"
        >
          <Square className="w-5 h-5" />
          Finish Workout
        </button>

        {/* Exercise picker modal */}
        {showExercisePicker && (
          <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setShowExercisePicker(false)}>
            <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
              <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">Select Exercise</h3>
                <button onClick={() => setShowExercisePicker(false)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={searchExercise}
                    onChange={(e) => setSearchExercise(e.target.value)}
                    placeholder="Search exercises..."
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 transition text-sm"
                    autoFocus
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-1">
                {filteredExercises.map(ex => (
                  <button
                    key={ex.id}
                    onClick={() => selectExercise(ex)}
                    className={`w-full text-left px-4 py-3 hover:bg-slate-800 rounded-xl transition flex items-center justify-between ${
                      currentExerciseId === ex.id ? "bg-brand-600/20 border border-brand-500/30" : ""
                    }`}
                  >
                    <div>
                      <p className="text-sm font-medium text-white">{ex.name}</p>
                      <p className="text-xs text-slate-500">{ex.muscleGroup} · {ex.equipment || "Bodyweight"}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-600" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // WORKOUT LIST VIEW
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Workouts</h1>
          <p className="text-slate-400 mt-1">Track your training sessions</p>
        </div>
        <button
          onClick={() => startWorkout()}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-medium rounded-xl transition"
        >
          <Play className="w-5 h-5" />
          Quick Workout
        </button>
      </div>

      {pastWorkouts.length === 0 ? (
        <div className="text-center py-20 bg-slate-900 border border-slate-800 rounded-2xl">
          <Timer className="w-16 h-16 text-slate-700 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No workouts yet</h3>
          <p className="text-slate-400 mb-6 max-w-md mx-auto">
            Start your first workout or choose a routine to begin.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => startWorkout()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-medium rounded-xl transition"
            >
              <Play className="w-5 h-5" />
              Quick Workout
            </button>
            <Link
              href="/dashboard/routines"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl transition border border-slate-700"
            >
              <Dumbbell className="w-5 h-5" />
              Browse Routines
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {pastWorkouts.map((w) => (
            <Link
              key={w.id}
              href={`/dashboard/workout/${w.id}`}
              className="flex items-center justify-between p-5 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl transition group"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 bg-brand-600/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Dumbbell className="w-6 h-6 text-brand-400" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-white truncate">{w.name}</p>
                  <div className="flex items-center gap-3 text-sm text-slate-500 mt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatDate(w.startedAt)}
                    </span>
                    <span>{w.exerciseCount} exercises</span>
                    <span>{w.totalSets} sets</span>
                  </div>
                </div>
              </div>
              <div className="text-right flex-shrink-0 ml-4">
                <p className="font-semibold text-white">{formatVolume(w.totalVolume)} lbs</p>
                {w.durationMinutes && (
                  <p className="text-sm text-slate-500">{w.durationMinutes} min</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
