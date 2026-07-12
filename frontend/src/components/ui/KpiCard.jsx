export default function KpiCard({ label, value, suffix = "" }) {
  return (
    <div className="rounded-[28px] border border-slate-200/70 bg-slate-50/95 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.08)] animate-fadeIn">
      <div className="text-xs uppercase tracking-[0.22em] text-slate-500">{label}</div>
      <div className="mt-3 text-3xl font-semibold text-slate-950">{value}{suffix}</div>
      <div className="mt-4 h-1.5 w-full rounded-full bg-slate-200" />
    </div>
  );
}
