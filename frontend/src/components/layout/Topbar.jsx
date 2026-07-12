import { useAuth } from "../../context/AuthContext";

export default function Topbar() {
  const { user, logout } = useAuth();

  const initials = (user?.name || "Guest User")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="w-full rounded-[32px] border border-slate-200/70 bg-white/95 p-6 shadow-[0_32px_90px_rgba(15,23,42,0.08)]">
      <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">Welcome back</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold text-slate-950">Command your fleet</h1>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-slate-700">Premium</span>
          </div>
        </div>

        <div className="flex flex-1 flex-col items-start gap-4 xl:items-center xl:flex-row xl:justify-between">
          <div className="relative w-full max-w-md xl:w-[420px]">
            <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input type="text" placeholder="Search dispatch, vehicles, reports..." className="form-field pl-12 pr-4 w-full" />
          </div>

          <div className="ml-auto flex items-center gap-3 xl:gap-4">
            <button className="button-secondary flex items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700">N</span>
              Notifications
            </button>

            <div className="flex items-center gap-3 rounded-[28px] border border-slate-200 bg-slate-50 px-4 py-2 shadow-sm">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 text-sm font-semibold text-white shadow-lg">
                {initials}
              </div>
              <div className="min-w-[130px] text-left">
                <div className="text-sm font-semibold text-slate-950">{user?.name || "Guest User"}</div>
                <div className="text-xs text-slate-500">{user?.role || "Unknown Role"}</div>
              </div>
            </div>

            <button onClick={logout} className="button-primary whitespace-nowrap">Logout</button>
          </div>
        </div>
      </div>
    </div>
  );
}
