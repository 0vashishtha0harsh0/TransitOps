export default function KpiCard({ label, value, suffix = "" }) {
  return (
    <div className="glass-card rounded-[28px] p-5 shadow-card border-white/10 animate-fadeIn">
      <div className="text-xs uppercase tracking-[0.22em] text-slate-400">{label}</div>
      <div className="mt-3 text-3xl font-semibold text-white">{value}{suffix}</div>
      <div className="mt-3 h-1.5 w-full rounded-full bg-gradient-to-r from-cyan-400/40 to-emerald-400/40" />
    </div>
  );
}
