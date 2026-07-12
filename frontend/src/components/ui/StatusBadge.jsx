const COLORS = {
  Available: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/20",
  "On Trip": "bg-sky-500/15 text-sky-300 border border-sky-500/20",
  "In Shop": "bg-amber-500/15 text-amber-300 border border-amber-500/20",
  Retired: "bg-slate-500/15 text-slate-300 border border-slate-500/20",
  "Off Duty": "bg-slate-500/15 text-slate-300 border border-slate-500/20",
  Suspended: "bg-rose-500/15 text-rose-300 border border-rose-500/20",
  Draft: "bg-violet-500/15 text-violet-300 border border-violet-500/20",
  Dispatched: "bg-cyan-500/15 text-cyan-300 border border-cyan-500/20",
  Completed: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/20",
  Cancelled: "bg-rose-500/15 text-rose-300 border border-rose-500/20",
  Open: "bg-amber-500/15 text-amber-300 border border-amber-500/20",
  Closed: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/20",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] ${COLORS[status] || "bg-slate-700/50 text-slate-200 border border-slate-500/20"}`}>
      <span className="h-2.5 w-2.5 rounded-full bg-current/40" />
      {status}
    </span>
  );
}
