"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Dumbbell,
  TrendingUp,
  Flame,
  Trophy,
  Timer,
  ChevronRight,
  Calendar,
  Target,
  Zap,
} from "lucide-react";

type Stats = {
  totalWorkouts: number;
  recentWorkouts: number;
  totalSets: number;
  totalVolume: number;
  streak: number;
  muscleGroups: { name: string; volume: number; sets: number }[];
  weeklyData: { week: string; workouts: number }[];
  personalRecords: { name: string; weight: number }[];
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

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentWorkouts, setRecentWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/stats").then(r => r.json()),
      fetch("/api/workouts").then(r => r.json()),
    ]).then(([statsData, workoutsData]) => {
      setStats(statsData);
      setRecentWorkouts(workoutsData.slice(0, 5));
      setLoading(false);
    });
  }, []);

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
    if (vol >= 1000000) return `${(vol / 1000000).toFixed(1)}M`;
    if (vol >= 1000) return `${(vol / 1000).toFixed(1)}K`;
    return vol.toString();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-slate-800 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-900 rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="h-64 bg-slate-900 rounded-2xl animate-pulse" />
          <div className="h-64 bg-slate-900 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 mt-1">Welcome back! Here&apos;s your training overview.</p>
      </div>

      {/* Quick action */}
      <Link
        href="/dashboard/workout"
        className="block bg-gradient-to-r from-brand-600 to-accent-600 rounded-2xl p-6 hover:from-brand-500 hover:to-accent-500 transition group"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Start Workout</h3>
              <p className="text-white/70 text-sm">Begin a new training session</p>
            </div>
          </div>
          <ChevronRight className="w-6 h-6 text-white/60 group-hover:translate-x-1 transition-transform" />
        </div>
      </Link>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-brand-600/20 rounded-xl flex items-center justify-center">
              <Calendar className="w-5 h-5 text-brand-400" />
            </div>
            <span className="text-sm text-slate-400">Total Workouts</span>
          </div>
          <p className="text-3xl font-bold text-white">{stats?.totalWorkouts || 0}</p>
          <p className="text-xs text-slate-500 mt-1">{stats?.recentWorkouts || 0} in last 30 days</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-success-500/20 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-success-400" />
            </div>
            <span className="text-sm text-slate-400">Total Volume</span>
          </div>
          <p className="text-3xl font-bold text-white">{formatVolume(stats?.totalVolume || 0)}</p>
          <p className="text-xs text-slate-500 mt-1">lbs lifted all time</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-warning-500/20 rounded-xl flex items-center justify-center">
              <Flame className="w-5 h-5 text-warning-400" />
            </div>
            <span className="text-sm text-slate-400">Streak</span>
          </div>
          <p className="text-3xl font-bold text-white">{stats?.streak || 0}</p>
          <p className="text-xs text-slate-500 mt-1">consecutive days</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-accent-500/20 rounded-xl flex items-center justify-center">
              <Target className="w-5 h-5 text-accent-400" />
            </div>
            <span className="text-sm text-slate-400">Total Sets</span>
          </div>
          <p className="text-3xl font-bold text-white">{stats?.totalSets || 0}</p>
          <p className="text-xs text-slate-500 mt-1">completed sets</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent workouts */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white">Recent Workouts</h3>
            <Link href="/dashboard/workout" className="text-sm text-brand-400 hover:text-brand-300 transition">
              View all →
            </Link>
          </div>

          {recentWorkouts.length === 0 ? (
            <div className="text-center py-8">
              <Dumbbell className="w-12 h-12 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500">No workouts yet</p>
              <p className="text-sm text-slate-600">Start your first workout to see it here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentWorkouts.map((w) => (
                <Link
                  key={w.id}
                  href={`/dashboard/workout/${w.id}`}
                  className="flex items-center justify-between p-4 bg-slate-800/50 hover:bg-slate-800 rounded-xl transition group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 bg-brand-600/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Dumbbell className="w-5 h-5 text-brand-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-white truncate">{w.name}</p>
                      <p className="text-xs text-slate-500">
                        {formatDate(w.startedAt)} · {w.exerciseCount} exercises · {w.totalSets} sets
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0 ml-3">
                    <p className="text-sm font-medium text-slate-300">{formatVolume(w.totalVolume)} lbs</p>
                    {w.durationMinutes && (
                      <p className="text-xs text-slate-500">{w.durationMinutes} min</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Personal Records */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white">Personal Records</h3>
            <Link href="/dashboard/analytics" className="text-sm text-brand-400 hover:text-brand-300 transition">
              Analytics →
            </Link>
          </div>

          {stats?.personalRecords && stats.personalRecords.length > 0 ? (
            <div className="space-y-3">
              {stats.personalRecords.map((pr, i) => (
                <div
                  key={pr.name}
                  className="flex items-center justify-between p-4 bg-slate-800/50 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                      i === 0 ? "bg-yellow-500/20 text-yellow-400" :
                      i === 1 ? "bg-slate-400/20 text-slate-300" :
                      i === 2 ? "bg-orange-500/20 text-orange-400" :
                      "bg-slate-700/50 text-slate-400"
                    }`}>
                      {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
                    </div>
                    <p className="font-medium text-white">{pr.name}</p>
                  </div>
                  <p className="text-lg font-bold text-brand-400">{pr.weight} lbs</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Trophy className="w-12 h-12 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500">No records yet</p>
              <p className="text-sm text-slate-600">Complete workouts to set your PRs</p>
            </div>
          )}
        </div>
      </div>

      {/* Muscle group breakdown */}
      {stats?.muscleGroups && stats.muscleGroups.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-6">Muscle Group Activity</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {stats.muscleGroups.map((mg) => {
              const maxVol = Math.max(...stats.muscleGroups.map(g => g.volume));
              const pct = maxVol > 0 ? (mg.volume / maxVol) * 100 : 0;
              return (
                <div key={mg.name} className="text-center p-4 bg-slate-800/50 rounded-xl">
                  <div className="relative w-16 h-16 mx-auto mb-3">
                    <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                      <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        className="text-slate-700"
                      />
                      <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeDasharray={`${pct}, 100`}
                        className="text-brand-500"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
                      {mg.sets}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-white">{mg.name}</p>
                  <p className="text-xs text-slate-500">{formatVolume(mg.volume)} lbs</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
