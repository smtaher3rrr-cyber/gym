"use client";

import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Dumbbell,
  Filter,
  X,
} from "lucide-react";

type Exercise = {
  id: number;
  name: string;
  muscleGroup: string;
  equipment: string | null;
  description: string | null;
  isGlobal: boolean | null;
};

const MUSCLE_GROUPS = ["All", "Chest", "Back", "Legs", "Shoulders", "Arms", "Core"];

export default function ExercisesPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterMuscle, setFilterMuscle] = useState("All");
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newMuscleGroup, setNewMuscleGroup] = useState("Chest");
  const [newEquipment, setNewEquipment] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/exercises").then(r => r.json()).then(data => {
      setExercises(data);
      setLoading(false);
    });
  }, []);

  const createExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setSaving(true);

    const res = await fetch("/api/exercises", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        muscleGroup: newMuscleGroup,
        equipment: newEquipment || null,
        description: newDescription || null,
      }),
    });

    const exercise = await res.json();
    setExercises(prev => [...prev, exercise]);
    setShowCreate(false);
    setNewName("");
    setNewEquipment("");
    setNewDescription("");
    setSaving(false);
  };

  const filtered = exercises.filter(ex => {
    const matchesSearch = ex.name.toLowerCase().includes(search.toLowerCase()) ||
      ex.muscleGroup.toLowerCase().includes(search.toLowerCase()) ||
      (ex.equipment && ex.equipment.toLowerCase().includes(search.toLowerCase()));
    const matchesMuscle = filterMuscle === "All" || ex.muscleGroup === filterMuscle;
    return matchesSearch && matchesMuscle;
  });

  const grouped = filtered.reduce((acc, ex) => {
    const group = ex.muscleGroup;
    if (!acc[group]) acc[group] = [];
    acc[group].push(ex);
    return acc;
  }, {} as Record<string, Exercise[]>);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-slate-800 rounded-lg animate-pulse" />
        <div className="h-12 bg-slate-900 rounded-xl animate-pulse" />
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-slate-900 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Exercise Library</h1>
          <p className="text-slate-400 mt-1">{exercises.length} exercises available</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-medium rounded-xl transition"
        >
          <Plus className="w-5 h-5" />
          Add Exercise
        </button>
      </div>

      {/* Search and filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exercises..."
            className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {MUSCLE_GROUPS.map(mg => (
            <button
              key={mg}
              onClick={() => setFilterMuscle(mg)}
              className={`px-4 py-2.5 text-sm font-medium rounded-xl transition ${
                filterMuscle === mg
                  ? "bg-brand-600 text-white"
                  : "bg-slate-900 text-slate-400 border border-slate-800 hover:border-slate-700 hover:text-white"
              }`}
            >
              {mg}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise list */}
      {Object.keys(grouped).length === 0 ? (
        <div className="text-center py-20 bg-slate-900 border border-slate-800 rounded-2xl">
          <Dumbbell className="w-16 h-16 text-slate-700 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No exercises found</h3>
          <p className="text-slate-400">Try a different search term or filter.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([group, exs]) => (
            <div key={group}>
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3 px-1">
                {group} <span className="text-slate-600">({exs.length})</span>
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {exs.map(ex => (
                  <div
                    key={ex.id}
                    className="bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-brand-600/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Dumbbell className="w-5 h-5 text-brand-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-white">{ex.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {ex.equipment || "Bodyweight"}
                          {!ex.isGlobal && (
                            <span className="ml-2 text-brand-400">Custom</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create exercise modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setShowCreate(false)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white">Add Custom Exercise</h3>
              <button onClick={() => setShowCreate(false)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={createExercise} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Exercise Name *</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                  placeholder="e.g., Bulgarian Split Squat"
                  required
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Muscle Group *</label>
                <select
                  value={newMuscleGroup}
                  onChange={(e) => setNewMuscleGroup(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition appearance-none"
                >
                  {MUSCLE_GROUPS.filter(m => m !== "All").map(mg => (
                    <option key={mg} value={mg}>{mg}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Equipment</label>
                <input
                  type="text"
                  value={newEquipment}
                  onChange={(e) => setNewEquipment(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                  placeholder="e.g., Dumbbells, Barbell, Machine"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || !newName.trim()}
                  className="flex-1 py-3 bg-brand-600 hover:bg-brand-500 text-white font-medium rounded-xl transition disabled:opacity-50"
                >
                  {saving ? "Adding..." : "Add Exercise"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
