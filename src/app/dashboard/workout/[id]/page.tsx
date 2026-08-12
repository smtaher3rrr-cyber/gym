"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Dumbbell,
  Trash2,
  Calendar,
  TrendingUp,
  Target,
  Check,
} from "lucide-react";

type WorkoutSet = {
  id: number;
  exerciseId: number;
  setNumber: number;
  reps: number | null;
  weight: number | null;
  rpe: number | null;
  isWarmup: boolean | null;
  completedAt: string;
  exerciseName: string;
  muscleGroup: string;
};

type WorkoutDetail = {
  id: number;
  name: string;
  startedAt: string;
  completedAt: string | null;
  durationMinutes: number | null;
  notes: string | null;
  sets: WorkoutSet[];
};

export default function WorkoutDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [workout, setWorkout] = useState<WorkoutDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/workouts/${id}`).then(r => r.json()).then(data => {
      setWorkout(data);
      setLoading(false);
    });
  }, [id]);

  const deleteWorkout = async () => {
    if (!confirm("Delete this workout? This cannot be undone.")) return;
    await fetch(`/api/workouts/${id}`, { method: "DELETE" });
    router.push("/dashboard/workout");
  };

  if (loading || !workout) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="h-10 w-64 bg-slate-800 rounded-lg animate-pulse" />
        <div className="h-48 bg-slate-900 rounded-2xl animate-pulse" />
        <div className="h-64 bg-slate-900 rounded-2xl animate-pulse" />
      </div>
    );
  }

  // Group sets by exercise
  const exerciseGroups = workout.sets.reduce((acc, set) => {
    if (!acc[set.exerciseId]) {
      acc[set.exerciseId] = {
        name: set.exerciseName,
        muscleGroup: set.muscleGroup,
        sets: [],
      };
    }
    acc[set.exerciseId].sets.push(set);
    return acc;
  }, {} as Record<number, { name: string; muscleGroup: string; sets: WorkoutSet[] }>);

  const totalVolume = workout.sets.reduce((a, s) => a + ((s.weight || 0) * (s.reps || 0)), 0);
  const uniqueExercises = Object.keys(exerciseGroups).length;
  const muscleGroups = [...new Set(workout.sets.map(s => s.muscleGroup))];

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-white">{workout.name}</h1>
            <p className="text-slate-400 mt-1">
              {new Date(workout.startedAt).toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
        <button
          onClick={deleteWorkout}
          className="p-2 text-slate-500 hover:text-danger-400 hover:bg-slate-800 rounded-xl transition"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
          <Clock className="w-5 h-5 text-brand-400 mx-auto mb-2" />
          <p className="text-lg font-bold text-white">{workout.durationMinutes || "—"}</p>
          <p className="text-xs text-slate-500">minutes</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
          <Dumbbell className="w-5 h-5 text-accent-400 mx-auto mb-2" />
          <p className="text-lg font-bold text-white">{uniqueExercises}</p>
          <p className="text-xs text-slate-500">exercises</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
          <Target className="w-5 h-5 text-success-400 mx-auto mb-2" />
          <p className="text-lg font-bold text-white">{workout.sets.length}</p>
          <p className="text-xs text-slate-500">total sets</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
          <TrendingUp className="w-5 h-5 text-warning-400 mx-auto mb-2" />
          <p className="text-lg font-bold text-white">{totalVolume >= 1000 ? `${(totalVolume / 1000).toFixed(1)}K` : totalVolume}</p>
          <p className="text-xs text-slate-500">lbs volume</p>
        </div>
      </div>

      {/* Muscle groups */}
      {muscleGroups.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {muscleGroups.map(mg => (
            <span key={mg} className="px-3 py-1.5 bg-brand-600/20 border border-brand-500/30 text-brand-300 text-xs font-medium rounded-lg">
              {mg}
            </span>
          ))}
        </div>
      )}

      {/* Exercise breakdown */}
      <div className="space-y-4">
        {Object.entries(exerciseGroups).map(([exId, group]) => (
          <div key={exId} className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-brand-600/20 rounded-lg flex items-center justify-center">
                <Dumbbell className="w-5 h-5 text-brand-400" />
              </div>
              <div>
                <h3 className="font-bold text-white">{group.name}</h3>
                <p className="text-xs text-slate-500">{group.muscleGroup}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-4 text-xs text-slate-500 font-medium px-3 pb-1">
                <span>Set</span>
                <span className="text-center">Weight</span>
                <span className="text-center">Reps</span>
                <span className="text-center">Volume</span>
              </div>
              {group.sets.map((set) => (
                <div
                  key={set.id}
                  className="grid grid-cols-4 items-center px-3 py-2.5 bg-slate-800/50 rounded-xl text-sm"
                >
                  <span className="text-slate-400 flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-success-400" />
                    {set.setNumber}
                  </span>
                  <span className="text-center font-medium text-white">{set.weight || 0} lbs</span>
                  <span className="text-center font-medium text-white">{set.reps || 0}</span>
                  <span className="text-center text-slate-400">
                    {((set.weight || 0) * (set.reps || 0)).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-3 pt-3 border-t border-slate-800 flex justify-between text-sm">
              <span className="text-slate-500">{group.sets.length} sets total</span>
              <span className="font-medium text-white">
                {group.sets.reduce((a, s) => a + ((s.weight || 0) * (s.reps || 0)), 0).toLocaleString()} lbs
              </span>
            </div>
          </div>
        ))}
      </div>

      {workout.notes && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="font-bold text-white mb-2">Notes</h3>
          <p className="text-slate-400">{workout.notes}</p>
        </div>
      )}
    </div>
  );
}
