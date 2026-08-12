"use client";

import { useState, useEffect } from "react";
import {
  BarChart3,
  TrendingUp,
  Target,
  Dumbbell,
  Calendar,
  Trophy,
  Flame,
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

export default function AnalyticsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats").then(r => r.json()).then(data => {
      setStats(data);
      setLoading(false);
    });
  }, []);

  const formatVolume = (vol: number) => {
    if (vol >= 1000000) return `${(vol / 1000000).toFixed(1)}M`;
    if (vol >= 1000) return `${(vol / 1000).toFixed(1)}K`;
    return vol.toString();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-slate-800 rounded-lg animate-pulse" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-900 rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="h-64 bg-slate-900 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!stats) return null;

  const maxWeekly = Math.max(...stats.weeklyData.map(w => w.workouts), 1);
  const maxMuscleVol = Math.max(...stats.muscleGroups.map(m => m.volume), 1);

  // Color palette for muscle groups
  const muscleColors: Record<string, string> = {
    Chest: "bg-brand-500",
    Back: "bg-accent-500",
    Legs: "bg-success-500",
    Shoulders: "bg-warning-500",
    Arms: "bg-danger-500",
    Core: "bg-cyan-500",
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-white">Analytics</h1>
        <p className="text-slate-400 mt-1">Track your fitness progress over time</p>
      </div>

      {/* Overview stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-brand-600/20 rounded-xl flex items-center justify-center">
              <Calendar className="w-5 h-5 text-brand-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{stats.totalWorkouts}</p>
          <p className="text-sm text-slate-500 mt-1">Total Workouts</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-success-500/20 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-success-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{formatVolume(stats.totalVolume)}</p>
          <p className="text-sm text-slate-500 mt-1">Total Volume (lbs)</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-accent-500/20 rounded-xl flex items-center justify-center">
              <Target className="w-5 h-5 text-accent-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{stats.totalSets}</p>
          <p className="text-sm text-slate-500 mt-1">Total Sets</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-warning-500/20 rounded-xl flex items-center justify-center">
              <Flame className="w-5 h-5 text-warning-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{stats.streak}</p>
          <p className="text-sm text-slate-500 mt-1">Day Streak</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Weekly frequency chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-6">Weekly Frequency</h3>
          <div className="flex items-end gap-3 h-48">
            {stats.weeklyData.map((w, i) => (
              <div key={i} className="flex-1 flex flex-col items-center">
                <div className="w-full flex flex-col justify-end h-40">
                  <div
                    className="w-full bg-gradient-to-t from-brand-600 to-brand-400 rounded-t-lg transition-all duration-500 min-h-[4px]"
                    style={{
                      height: `${Math.max((w.workouts / maxWeekly) * 100, 3)}%`,
                    }}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">{w.week}</p>
                <p className="text-xs font-medium text-white">{w.workouts}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Personal records */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-6">
            <span className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-warning-400" />
              Personal Records
            </span>
          </h3>
          {stats.personalRecords.length > 0 ? (
            <div className="space-y-4">
              {stats.personalRecords.map((pr, i) => (
                <div key={pr.name} className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                    i === 0 ? "bg-yellow-500/20 text-yellow-400" :
                    i === 1 ? "bg-slate-400/20 text-slate-300" :
                    i === 2 ? "bg-orange-500/20 text-orange-400" :
                    "bg-slate-700/50 text-slate-400"
                  }`}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white truncate">{pr.name}</p>
                  </div>
                  <p className="text-lg font-bold text-brand-400">{pr.weight} lbs</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Trophy className="w-12 h-12 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500">No records yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Muscle group volume */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-6">Volume by Muscle Group</h3>
        {stats.muscleGroups.length > 0 ? (
          <div className="space-y-4">
            {stats.muscleGroups.map((mg) => {
              const pct = (mg.volume / maxMuscleVol) * 100;
              const color = muscleColors[mg.name] || "bg-slate-500";
              return (
                <div key={mg.name}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium text-white">{mg.name}</span>
                    <div className="flex items-center gap-3 text-sm">
                      <span className="text-slate-500">{mg.sets} sets</span>
                      <span className="font-medium text-white">{formatVolume(mg.volume)} lbs</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-3">
                    <div
                      className={`${color} h-3 rounded-full transition-all duration-700`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <BarChart3 className="w-16 h-16 text-slate-700 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No data yet</h3>
            <p className="text-slate-400">Complete workouts to see your muscle group breakdown.</p>
          </div>
        )}
      </div>

      {/* Training distribution */}
      {stats.muscleGroups.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-6">Training Distribution</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {stats.muscleGroups.map((mg) => {
              const totalSets = stats.muscleGroups.reduce((a, g) => a + g.sets, 0);
              const pct = totalSets > 0 ? Math.round((mg.sets / totalSets) * 100) : 0;
              return (
                <div key={mg.name} className="text-center p-4 bg-slate-800/50 rounded-xl">
                  <div className="relative w-20 h-20 mx-auto mb-3">
                    <svg className="w-20 h-20 -rotate-90" viewBox="0 0 36 36">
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
                    <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-white">
                      {pct}%
                    </span>
                  </div>
                  <p className="text-sm font-medium text-white">{mg.name}</p>
                  <p className="text-xs text-slate-500">{mg.sets} sets</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
