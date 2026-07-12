import { useAuth } from "../../context/AuthContext";

export default function Topbar() {
  const { user, logout } = useAuth();

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  return (
    <header className="h-16 shrink-0 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl px-6 flex items-center justify-between gap-4">
      <div className="flex flex-1 items-center gap-4">
        <div className="rounded-2xl bg-slate-900/70 px-4 py-2 text-sm text-slate-300 shadow-sm shadow-black/10">
          <span className="text-slate-100">Search fleet, drivers, routes...</span>
        </div>
        <input
          type="text"
          placeholder="Search dispatch, vehicles, reports..."
          className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
        />
      </div>
      <div className="flex items-center gap-4">
        <div className="rounded-2xl bg-slate-900/75 px-4 py-2 text-right text-sm text-slate-300">
          <div className="font-semibold text-slate-100">{user?.name || "Guest User"}</div>
          <div className="text-xs text-slate-500">{user?.role || "Unknown Role"}</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-3xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20">
            {initials}
          </div>
          <button onClick={logout} className="rounded-2xl border border-slate-800 bg-slate-900/75 px-4 py-2 text-sm text-slate-300 transition hover:border-cyan-400/50 hover:text-white">
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
