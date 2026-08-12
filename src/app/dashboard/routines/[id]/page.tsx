"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Dumbbell,
  Search,
  X,
  Play,
} from "lucide-react";
import Link from "next/link";

type Exercise = {
  id: number;
  name: string;
  muscleGroup: string;
  equipment: string | null;
};

type RoutineExercise = {
  id?: number;
  exerciseId: number;
  exerciseName: string;
  muscleGroup: string;
  targetSets: number;
  targetReps: number;
  targetWeight: number | null;
  restSeconds: number;
  notes: string;
};

type Routine = {
  id: number;
  name: string;
  description: string | null;
  difficulty: string | null;
  estimatedMinutes: number | null;
  exercises: RoutineExercise[];
};

export default function EditRoutinePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState("intermediate");
  const [estimatedMinutes, setEstimatedMinutes] = useState<number | "">("");
  const [allExercises, setAllExercises] = useState<Exercise[]>([]);
  const [routineExercises, setRoutineExercises] = useState<RoutineExercise[]>([]);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [searchExercise, setSearchExercise] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/routines/${id}`).then(r => r.json()),
      fetch("/api/exercises").then(r => r.json()),
    ]).then(([routineData, exercisesData]) => {
      setRoutine(routineData);
      setName(routineData.name);
      setDescription(routineData.description || "");
      setDifficulty(routineData.difficulty || "intermediate");
      setEstimatedMinutes(routineData.estimatedMinutes || "");
      setRoutineExercises(routineData.exercises.map((ex: RoutineExercise & { exerciseName?: string }) => ({
        exerciseId: ex.exerciseId,
        exerciseName: ex.exerciseName || "",
        muscleGroup: ex.muscleGroup || "",
        targetSets: ex.targetSets || 3,
        targetReps: ex.targetReps || 10,
        targetWeight: ex.targetWeight,
        restSeconds: ex.restSeconds || 60,
        notes: ex.notes || "",
      })));
      setAllExercises(exercisesData);
      setLoading(false);
    });
  }, [id]);

  const addExercise = (ex: Exercise) => {
    setRoutineExercises(prev => [...prev, {
      exerciseId: ex.id,
      exerciseName: ex.name,
      muscleGroup: ex.muscleGroup,
      targetSets: 3,
      targetReps: 10,
      targetWeight: null,
      restSeconds: 60,
      notes: "",
    }]);
    setShowExercisePicker(false);
    setSearchExercise("");
  };

  const removeExercise = (index: number) => {
    setRoutineExercises(prev => prev.filter((_, i) => i !== index));
  };

  const updateExercise = (index: number, field: string, value: number | string | null) => {
    setRoutineExercises(prev => prev.map((ex, i) =>
      i === index ? { ...ex, [field]: value } : ex
    ));
  };

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/routines/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          difficulty,
          estimatedMinutes: estimatedMinutes || null,
          exercises: routineExercises.map(ex => ({
            exerciseId: ex.exerciseId,
            targetSets: ex.targetSets,
            targetReps: ex.targetReps,
            targetWeight: ex.targetWeight,
            restSeconds: ex.restSeconds,
            notes: ex.notes,
          })),
        }),
      });

      if (res.ok) {
        router.push("/dashboard/routines");
      }
    } finally {
      setSaving(false);
    }
  };

  const filteredExercises = allExercises.filter(ex =>
    ex.name.toLowerCase().includes(searchExercise.toLowerCase()) ||
    ex.muscleGroup.toLowerCase().includes(searchExercise.toLowerCase())
  );

  const groupedExercises = filteredExercises.reduce((acc, ex) => {
    const group = ex.muscleGroup;
    if (!acc[group]) acc[group] = [];
    acc[group].push(ex);
    return acc;
  }, {} as Record<string, Exercise[]>);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="h-10 w-64 bg-slate-800 rounded-lg animate-pulse" />
        <div className="h-48 bg-slate-900 rounded-2xl animate-pulse" />
        <div className="h-64 bg-slate-900 rounded-2xl animate-pulse" />
      </div>
    );
  }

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
            <h1 className="text-3xl font-bold text-white">Edit Routine</h1>
            <p className="text-slate-400 mt-1">Update your workout routine</p>
          </div>
        </div>
        <Link
          href={`/dashboard/workout?routineId=${id}`}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-success-600 hover:bg-success-500 text-white text-sm font-medium rounded-xl transition"
        >
          <Play className="w-4 h-4" />
          Start
        </Link>
      </div>

      {/* Routine details */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Routine Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition resize-none"
            rows={2}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition appearance-none"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Est. Duration (min)</label>
            <input
              type="number"
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(e.target.value ? parseInt(e.target.value) : "")}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
            />
          </div>
        </div>
      </div>

      {/* Exercises */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-white">Exercises ({routineExercises.length})</h3>
          <button
            onClick={() => setShowExercisePicker(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white text-sm font-medium rounded-xl transition"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>

        {routineExercises.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-slate-700 rounded-xl">
            <Dumbbell className="w-12 h-12 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500">No exercises added yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {routineExercises.map((ex, index) => (
              <div key={`${ex.exerciseId}-${index}`} className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-brand-600/20 rounded-lg flex items-center justify-center text-sm font-bold text-brand-400">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-white">{ex.exerciseName}</p>
                      <p className="text-xs text-slate-500">{ex.muscleGroup}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => removeExercise(index)}
                    className="p-2 text-slate-500 hover:text-danger-400 hover:bg-slate-700 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Sets</label>
                    <input
                      type="number"
                      value={ex.targetSets}
                      onChange={(e) => updateExercise(index, "targetSets", parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                      min={1}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Reps</label>
                    <input
                      type="number"
                      value={ex.targetReps}
                      onChange={(e) => updateExercise(index, "targetReps", parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                      min={1}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Weight</label>
                    <input
                      type="number"
                      value={ex.targetWeight ?? ""}
                      onChange={(e) => updateExercise(index, "targetWeight", e.target.value ? parseFloat(e.target.value) : null)}
                      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                      placeholder="lbs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Rest (s)</label>
                    <input
                      type="number"
                      value={ex.restSeconds}
                      onChange={(e) => updateExercise(index, "restSeconds", parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                      min={0}
                      step={15}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Save */}
      <div className="flex justify-end gap-3">
        <button
          onClick={() => router.back()}
          className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-xl transition"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={saving || !name.trim()}
          className="px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white font-medium rounded-xl transition flex items-center gap-2 disabled:opacity-50"
        >
          <Save className="w-5 h-5" />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {/* Exercise picker modal */}
      {showExercisePicker && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setShowExercisePicker(false)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Add Exercise</h3>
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
            <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-4">
              {Object.entries(groupedExercises).map(([group, exs]) => (
                <div key={group}>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{group}</p>
                  <div className="space-y-1">
                    {exs.map(ex => (
                      <button
                        key={ex.id}
                        onClick={() => addExercise(ex)}
                        className="w-full text-left px-4 py-3 hover:bg-slate-800 rounded-xl transition flex items-center justify-between group"
                      >
                        <div>
                          <p className="text-sm font-medium text-white">{ex.name}</p>
                          <p className="text-xs text-slate-500">{ex.equipment || "No equipment"}</p>
                        </div>
                        <Plus className="w-4 h-4 text-slate-600 group-hover:text-brand-400 transition" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
