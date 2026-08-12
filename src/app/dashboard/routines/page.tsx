"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  ListChecks,
  Clock,
  Dumbbell,
  Edit2,
  Trash2,
  Play,
  ChevronRight,
  Search,
  Shield,
  Zap,
  Flame,
} from "lucide-react";

type Routine = {
  id: number;
  name: string;
  description: string | null;
  difficulty: string | null;
  estimatedMinutes: number | null;
  exerciseCount: number;
  createdAt: string;
  updatedAt: string;
};

export default function RoutinesPage() {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchRoutines = async () => {
    const res = await fetch("/api/routines");
    const data = await res.json();
    setRoutines(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchRoutines();
  }, []);

  const deleteRoutine = async (id: number) => {
    setDeletingId(id);
    setRoutines(prev => prev.filter(r => r.id !== id));
    await fetch(`/api/routines/${id}`, { method: "DELETE" });
    setDeletingId(null);
  };

  const difficultyColors: Record<string, string> = {
    beginner: "bg-success-500/20 text-success-400 border-success-500/30",
    intermediate: "bg-warning-500/20 text-warning-400 border-warning-500/30",
    advanced: "bg-danger-500/20 text-danger-400 border-danger-500/30",
  };

  const difficultyIcons: Record<string, React.ReactNode> = {
    beginner: <Shield className="w-3 h-3" />,
    intermediate: <Zap className="w-3 h-3" />,
    advanced: <Flame className="w-3 h-3" />,
  };

  const filtered = routines.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-32 bg-slate-800 rounded-lg animate-pulse" />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-48 bg-slate-900 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Routines</h1>
          <p className="text-slate-400 mt-1">Build and manage your workout routines</p>
        </div>
        <Link
          href="/dashboard/routines/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-medium rounded-xl transition"
        >
          <Plus className="w-5 h-5" />
          New Routine
        </Link>
      </div>

      {routines.length > 0 && (
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search routines..."
            className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-slate-900 border border-slate-800 rounded-2xl">
          <ListChecks className="w-16 h-16 text-slate-700 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">
            {routines.length === 0 ? "No routines yet" : "No routines match your search"}
          </h3>
          <p className="text-slate-400 mb-6 max-w-md mx-auto">
            {routines.length === 0
              ? "Create your first workout routine to organize your training."
              : "Try a different search term."}
          </p>
          {routines.length === 0 && (
            <Link
              href="/dashboard/routines/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-medium rounded-xl transition"
            >
              <Plus className="w-5 h-5" />
              Create Routine
            </Link>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((routine) => (
            <div
              key={routine.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition group animate-slide-in"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-white truncate">{routine.name}</h3>
                  {routine.description && (
                    <p className="text-sm text-slate-400 mt-1 line-clamp-2">{routine.description}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 mb-4 flex-wrap">
                {routine.difficulty && (
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border ${difficultyColors[routine.difficulty] || difficultyColors.intermediate}`}>
                    {difficultyIcons[routine.difficulty || "intermediate"]}
                    {routine.difficulty}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
                  <Dumbbell className="w-3 h-3" />
                  {routine.exerciseCount} exercises
                </span>
                {routine.estimatedMinutes && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
                    <Clock className="w-3 h-3" />
                    {routine.estimatedMinutes} min
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 pt-4 border-t border-slate-800">
                <Link
                  href={`/dashboard/routines/${routine.id}`}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white text-sm font-medium rounded-xl transition"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit
                </Link>
                <Link
                  href={`/dashboard/workout?routineId=${routine.id}`}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-brand-600 hover:bg-brand-500 text-white text-sm font-medium rounded-xl transition"
                >
                  <Play className="w-4 h-4" />
                  Start
                </Link>
                <button
                  onClick={() => deleteRoutine(routine.id)}
                  className="p-2.5 text-slate-500 hover:text-danger-400 hover:bg-slate-800 rounded-xl transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
