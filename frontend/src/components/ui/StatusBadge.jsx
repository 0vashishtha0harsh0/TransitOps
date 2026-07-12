const COLORS = {
  Available: "text-emerald-700 bg-emerald-100 border border-emerald-200",
  "On Trip": "text-sky-700 bg-sky-100 border border-sky-200",
  "In Shop": "text-amber-800 bg-amber-100 border border-amber-200",
  Retired: "text-slate-700 bg-slate-100 border border-slate-200",
  "Off Duty": "text-slate-700 bg-slate-100 border border-slate-200",
  Suspended: "text-rose-700 bg-rose-100 border border-rose-200",
  Draft: "text-violet-700 bg-violet-100 border border-violet-200",
  Dispatched: "text-cyan-700 bg-cyan-100 border border-cyan-200",
  Completed: "text-emerald-700 bg-emerald-100 border border-emerald-200",
  Cancelled: "text-rose-700 bg-rose-100 border border-rose-200",
  Open: "text-amber-800 bg-amber-100 border border-amber-200",
  Closed: "text-emerald-700 bg-emerald-100 border border-emerald-200",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-md px-3 py-1 text-xs font-medium ${COLORS[status] || "text-slate-700 bg-slate-100 border border-slate-200"}`}>
      <span className="h-2.5 w-2.5 rounded-full bg-current/20" />
      {status}
    </span>
  );
}
