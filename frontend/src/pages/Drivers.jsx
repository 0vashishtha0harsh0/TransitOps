import { useEffect, useState } from "react";
import { getDrivers, createDriver, suspendDriver } from "../api/drivers";
import StatusBadge from "../components/ui/StatusBadge";
import { useAuth } from "../context/AuthContext";

const EMPTY_FORM = { name: "", licenseNumber: "", licenseCategory: "LMV", licenseExpiryDate: "", contactNumber: "", safetyScore: 100 };

export default function Drivers() {
  const { user } = useAuth();
  const [drivers, setDrivers] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  const canManage = user?.role === "SafetyOfficer" || user?.role === "FleetManager";
  const today = new Date().toISOString().slice(0, 10);

  async function load() {
    const params = {};
    if (statusFilter) params.status = statusFilter;
    const res = await getDrivers(params);
    setDrivers(res.data);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await createDriver({ ...form, safetyScore: Number(form.safetyScore) });
      setForm(EMPTY_FORM);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create driver.");
    }
  }

  async function handleSuspend(id) {
    if (!confirm("Suspend this driver?")) return;
    try {
      await suspendDriver(id);
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to suspend driver.");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold">Drivers & Safety Profiles</h2>
          <p className="text-sm text-gray-500">License validity, safety scores & compliance</p>
        </div>
        {canManage && (
          <button onClick={() => setShowForm((s) => !s)} className="bg-brand text-white text-sm px-4 py-2 rounded-md hover:bg-brand-light">
            {showForm ? "Cancel" : "+ Add Driver"}
          </button>
        )}
      </div>

      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="text-sm border rounded-md px-3 py-1.5 mb-4">
        <option value="">Status: All</option>
        <option>Available</option>
        <option>On Trip</option>
        <option>Off Duty</option>
        <option>Suspended</option>
      </select>

      {showForm && canManage && (
        <form onSubmit={handleCreate} className="glass-card rounded-[28px] p-5 mb-5 grid gap-4 xl:grid-cols-3 xl:items-end xl:gap-4 animate-fadeIn">
          <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <input required placeholder="License Number (unique)" value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <select value={form.licenseCategory} onChange={(e) => setForm({ ...form, licenseCategory: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20">
            <option>LMV</option>
            <option>HMV</option>
            <option>MC</option>
          </select>
          <input required type="date" value={form.licenseExpiryDate} onChange={(e) => setForm({ ...form, licenseExpiryDate: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <input required placeholder="Contact Number" value={form.contactNumber} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <input type="number" min="0" max="100" placeholder="Safety Score" value={form.safetyScore} onChange={(e) => setForm({ ...form, safetyScore: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <button type="submit" className="rounded-3xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.01]">Save Driver</button>
          {error && <p className="col-span-full rounded-3xl bg-rose-500/10 px-4 py-2 text-xs text-rose-200 ring-1 ring-rose-500/20">{error}</p>}
        </form>
      )}

      <div className="glass-card rounded-[28px] overflow-hidden animate-fadeIn">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-2">Name</th>
              <th className="text-left px-4 py-2">License No.</th>
              <th className="text-left px-4 py-2">Category</th>
              <th className="text-left px-4 py-2">Expiry</th>
              <th className="text-left px-4 py-2">Safety Score</th>
              <th className="text-left px-4 py-2">Status</th>
              {canManage && <th className="text-left px-4 py-2">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {drivers.map((d) => {
              const expired = d.licenseExpiryDate < today;
              return (
                <tr key={d.id} className="border-t">
                  <td className="px-4 py-2 font-medium">{d.name}</td>
                  <td className="px-4 py-2">{d.licenseNumber}</td>
                  <td className="px-4 py-2">{d.licenseCategory}</td>
                  <td className={`px-4 py-2 ${expired ? "text-red-600 font-medium" : ""}`}>
                    {d.licenseExpiryDate} {expired && "(expired)"}
                  </td>
                  <td className="px-4 py-2">{d.safetyScore}</td>
                  <td className="px-4 py-2"><StatusBadge status={d.status} /></td>
                  {canManage && (
                    <td className="px-4 py-2">
                      {d.status !== "Suspended" && (
                        <button onClick={() => handleSuspend(d.id)} className="text-xs text-red-600 hover:underline">
                          Suspend
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
            {drivers.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-400">No drivers found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
