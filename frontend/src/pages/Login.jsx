import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ROLE_OPTIONS = [
  { value: "FleetManager", label: "Fleet Manager" },
  { value: "Dispatcher", label: "Dispatcher" },
  { value: "SafetyOfficer", label: "Safety Officer" },
  { value: "FinancialAnalyst", label: "Financial Analyst" },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState(ROLE_OPTIONS[0].value);
  const [remember, setRemember] = useState(false);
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
    <div className="min-h-screen bg-[#d8d7d0] text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-7xl items-center px-6 py-10">
        <div className="grid w-full gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="relative overflow-hidden rounded-[40px] border border-slate-300/60 bg-[#e9e8e2] p-10 shadow-[0_35px_120px_-42px_rgba(15,23,42,0.25)]">
            <div className="absolute inset-y-0 right-0 hidden w-48 translate-x-12 rounded-full bg-orange-300/10 blur-3xl lg:block" />
            <div className="absolute inset-x-0 bottom-0 h-36 bg-[radial-gradient(circle_at_center,_rgba(243,156,18,0.16),_transparent_38%)]" />
            <div className="relative z-10 space-y-8">
              <div className="space-y-4">
                <h1 className="font-handwritten text-5xl font-semibold tracking-tight text-slate-950 sm:text-6xl">TransitOps</h1>
                <p className="max-w-xl text-lg text-slate-600">Smart Transport Operations Platform</p>
              </div>

              <div className="space-y-4">
                <h2 className="font-handwritten text-3xl font-semibold text-slate-900">One login, four roles:</h2>
                <ul className="space-y-3 text-base text-slate-700">
                  {ROLE_OPTIONS.map((option) => (
                    <li key={option.value} className="flex items-start gap-3">
                      <span className="mt-1 h-2.5 w-2.5 rounded-full bg-slate-900" />
                      <span>{option.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="relative overflow-hidden rounded-[40px] border border-slate-900/10 bg-slate-950 px-8 py-10 shadow-[0_35px_120px_-42px_rgba(15,23,42,0.45)] text-slate-100">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.14),_transparent_16%),radial-gradient(circle_at_bottom_right,_rgba(234,88,12,0.12),_transparent_18%)]" />
            <div className="relative z-10 space-y-8">
              <div className="space-y-2">
                <h2 className="text-4xl font-semibold tracking-tight">Sign in to your account</h2>
                <p className="text-sm text-slate-400">Enter your credentials to continue</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 text-sm">
                <div>
                  <label className="mb-2 block uppercase tracking-[0.3em] text-slate-500">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Raven.k@transitops.in"
                    className="w-full rounded-[24px] border border-slate-800 bg-slate-900/90 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block uppercase tracking-[0.3em] text-slate-500">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-[24px] border border-slate-800 bg-slate-900/90 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block uppercase tracking-[0.3em] text-slate-500">Role (RBAC)</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-[24px] border border-slate-800 bg-slate-900/90 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
                  >
                    {ROLE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value} className="bg-slate-950 text-slate-100">
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <label className="inline-flex cursor-pointer items-center gap-3 text-slate-300">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-orange-400 focus:ring-orange-400"
                    />
                    Remember me
                  </label>
                  <button type="button" className="text-sm text-orange-300 transition hover:text-orange-100">
                    Forgot password?
                  </button>
                </div>

                {error && <p className="rounded-3xl bg-rose-500/15 px-4 py-3 text-sm text-rose-200 ring-1 ring-rose-500/20">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-[24px] bg-orange-500 px-6 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-slate-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Signing in..." : "Sign In"}
                </button>
              </form>

              <div className="rounded-[28px] border border-slate-800/80 bg-slate-900/80 p-5 text-sm text-slate-400">
                <p className="mb-3 font-semibold text-slate-100">Access is scoped by role after login:</p>
                <ul className="space-y-2">
                  <li>Fleet Manager → Fleet, Maintenance</li>
                  <li>Dispatcher → Dashboard, Trips</li>
                  <li>Safety Officer → Drivers, Compliance</li>
                  <li>Financial Analyst → Fuel & Expenses, Analytics</li>
                </ul>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
