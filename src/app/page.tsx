"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Dumbbell, Flame, BarChart3, Timer, ChevronRight } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<"landing" | "login" | "register">("landing");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("user");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    // Check if already logged in
    fetch("/api/auth/me").then(r => {
      if (r.ok) router.push("/dashboard");
    });
    // Seed on first load
    fetch("/api/seed", { method: "POST" }).catch(() => {});
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body = mode === "login"
        ? { email, password }
        : { email, password, name, role };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }

      router.push("/dashboard");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "demo@gym.com", password: "demo123" }),
      });
      if (res.ok) {
        router.push("/dashboard");
      } else {
        setError("Demo account not available. Please seed the database first.");
      }
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  if (mode === "landing") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        {/* Hero */}
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-brand-600/20 to-accent-600/20 blur-3xl" />
          <div className="relative max-w-6xl mx-auto px-6 pt-12 pb-20">
            <nav className="flex items-center justify-between mb-20">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-accent-500 rounded-xl flex items-center justify-center">
                  <Dumbbell className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-brand-400 to-accent-400 bg-clip-text text-transparent">
                  FitForge
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setMode("login")}
                  className="px-5 py-2.5 text-sm font-medium text-slate-300 hover:text-white transition"
                >
                  Log In
                </button>
                <button
                  onClick={() => setMode("register")}
                  className="px-5 py-2.5 text-sm font-medium bg-brand-600 hover:bg-brand-500 text-white rounded-lg transition"
                >
                  Sign Up
                </button>
              </div>
            </nav>

            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600/20 border border-brand-500/30 rounded-full text-brand-300 text-sm mb-8">
                <Flame className="w-4 h-4" />
                Built for lifters who track seriously
              </div>
              <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6">
                <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                  Your Workouts,
                </span>
                <br />
                <span className="bg-gradient-to-r from-brand-400 to-accent-400 bg-clip-text text-transparent">
                  Supercharged
                </span>
              </h1>
              <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
                Build custom routines, log every set and rep, track your personal records,
                and see your progress with beautiful analytics. All in one place.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={quickLogin}
                  disabled={loading}
                  className="px-8 py-4 bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white font-semibold rounded-xl transition shadow-lg shadow-brand-600/25 flex items-center justify-center gap-2 text-lg disabled:opacity-50"
                >
                  {loading ? "Loading..." : "Try Demo Account"}
                  <ChevronRight className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setMode("register")}
                  className="px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl transition border border-slate-700 text-lg"
                >
                  Create Account
                </button>
              </div>
              {error && (
                <p className="mt-4 text-danger-400 text-sm">{error}</p>
              )}
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Dumbbell className="w-7 h-7" />,
                title: "Routine Builder",
                description: "Create and customize workout routines with drag-and-drop simplicity. Set target reps, weights, and rest periods.",
                gradient: "from-brand-500 to-brand-600",
              },
              {
                icon: <Timer className="w-7 h-7" />,
                title: "Live Tracking",
                description: "Log sets in real-time with built-in rest timers. Track reps, weight, and RPE for every set.",
                gradient: "from-accent-500 to-accent-600",
              },
              {
                icon: <BarChart3 className="w-7 h-7" />,
                title: "Smart Analytics",
                description: "Visualize your progress with muscle group breakdowns, volume trends, and personal records.",
                gradient: "from-success-500 to-success-600",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 hover:border-slate-700 transition group"
              >
                <div className={`w-14 h-14 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center text-white mb-5 group-hover:scale-110 transition`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-slate-400 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Demo credentials hint */}
        <div className="max-w-6xl mx-auto px-6 pb-20">
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 text-center">
            <p className="text-slate-400 text-sm">
              Demo credentials: <code className="text-brand-400 bg-slate-800 px-2 py-0.5 rounded">demo@gym.com</code> / <code className="text-brand-400 bg-slate-800 px-2 py-0.5 rounded">demo123</code>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-accent-500 rounded-xl flex items-center justify-center">
              <Dumbbell className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-brand-400 to-accent-400 bg-clip-text text-transparent">
              FitForge
            </span>
          </div>
          <h2 className="text-2xl font-bold text-white">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="text-slate-400 mt-1">
            {mode === "login" ? "Log in to continue your journey" : "Start tracking your progress today"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-5">
          {mode === "register" && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                placeholder="Alex Rivera"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">I am a...</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("user")}
                  className={`px-4 py-3 rounded-xl border text-sm font-medium transition ${
                    role === "user"
                      ? "bg-brand-600/20 border-brand-500 text-brand-300"
                      : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600"
                  }`}
                >
                  🏋️ Gym Goer
                </button>
                <button
                  type="button"
                  onClick={() => setRole("trainer")}
                  className={`px-4 py-3 rounded-xl border text-sm font-medium transition ${
                    role === "trainer"
                      ? "bg-brand-600/20 border-brand-500 text-brand-300"
                      : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600"
                  }`}
                >
                  🎯 Trainer
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-danger-500/10 border border-danger-500/30 text-danger-400 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white font-semibold rounded-xl transition shadow-lg shadow-brand-600/25 disabled:opacity-50"
          >
            {loading ? "Please wait..." : mode === "login" ? "Log In" : "Create Account"}
          </button>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
              className="text-sm text-brand-400 hover:text-brand-300 transition"
            >
              {mode === "login" ? "Don't have an account? Sign up" : "Already have an account? Log in"}
            </button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-700" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-slate-900 px-4 text-xs text-slate-500">or</span>
            </div>
          </div>

          <button
            type="button"
            onClick={quickLogin}
            disabled={loading}
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-medium rounded-xl transition text-sm disabled:opacity-50"
          >
            Quick Demo Login
          </button>
        </form>

        <div className="text-center mt-6">
          <button
            onClick={() => setMode("landing")}
            className="text-sm text-slate-500 hover:text-slate-400 transition"
          >
            ← Back to home
          </button>
        </div>
      </div>
    </div>
  );
}
