import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.22),_transparent_28%),radial-gradient(circle_at_30%_90%,_rgba(16,185,129,0.18),_transparent_20%)]" />
      <div className="relative mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6 py-12">
        <div className="grid w-full gap-8 rounded-[36px] border border-white/10 bg-slate-900/85 p-8 shadow-card backdrop-blur-xl sm:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6 animate-fadeIn">
            <div className="inline-flex items-center gap-3 rounded-3xl bg-cyan-400/10 px-4 py-2 text-sm text-cyan-200 shadow-[0_20px_60px_-40px_rgba(56,189,248,0.75)]">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-300/90" />
              Fleet operations reimagined
            </div>
            <div className="space-y-4">
              <h1 className="text-5xl font-semibold tracking-tight text-white sm:text-6xl">Welcome back to TransitOps</h1>
              <p className="max-w-xl text-sm leading-7 text-slate-300">Securely manage vehicles, dispatch, fuel, maintenance, and analytics with a modern interface built for transport teams.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200 shadow-inner">
                <p className="font-semibold text-white">Data-driven dispatch</p>
                <p className="mt-2 text-slate-400">Track fleet status and optimize routes in a single dashboard.</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200 shadow-inner">
                <p className="font-semibold text-white">Real-time visibility</p>
                <p className="mt-2 text-slate-400">See active trips, maintenance, and cost trends instantly.</p>
              </div>
            </div>
          </div>

          <div className="rounded-[28px] bg-slate-950/90 p-7 shadow-2xl shadow-slate-950/40 ring-1 ring-white/10 animate-fadeIn">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Secure access</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Sign in to continue</h2>
              </div>
              <div className="rounded-2xl bg-slate-900/80 px-3 py-2 text-xs uppercase tracking-[0.22em] text-cyan-300">Login</div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@transitops.in"
                  className="w-full rounded-3xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-3xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25"
                />
              </div>

              {error && <p className="rounded-3xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200 ring-1 ring-rose-500/20">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-3xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div className="mt-8 rounded-3xl border border-white/10 bg-slate-900/80 p-4 text-xs text-slate-400">
              <p className="font-semibold text-slate-200">Demo access</p>
              <p className="mt-2">fleet@transitops.in / password123</p>
              <p>dispatcher@transitops.in / password123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
