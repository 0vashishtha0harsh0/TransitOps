import { useEffect, useState } from "react";
import { getMaintenanceLogs, createMaintenanceLog, closeMaintenanceLog } from "../api/maintenance";
import { getVehicles } from "../api/vehicles";
import StatusBadge from "../components/ui/StatusBadge";

const EMPTY_FORM = { vehicleId: "", description: "", cost: "" };

export default function Maintenance() {
  const [logs, setLogs] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  async function loadAll() {
    const [logsRes, vehiclesRes] = await Promise.all([getMaintenanceLogs(), getVehicles()]);
    setLogs(logsRes.data);
    setVehicles(vehiclesRes.data.filter((v) => v.status !== "Retired"));
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await createMaintenanceLog({ ...form, cost: Number(form.cost) || 0 });
      setForm(EMPTY_FORM);
      setShowForm(false);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create maintenance record.");
    }
  }

  async function handleClose(id) {
    try {
      await closeMaintenanceLog(id);
      loadAll();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to close maintenance record.");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold">Maintenance</h2>
          <p className="text-sm text-gray-500">Log and track vehicle maintenance activity</p>
        </div>
        <button onClick={() => setShowForm((s) => !s)} className="bg-brand text-white text-sm px-4 py-2 rounded-md hover:bg-brand-light">
          {showForm ? "Cancel" : "+ New Maintenance Record"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="glass-card rounded-[28px] p-5 mb-5 grid gap-4 xl:grid-cols-3 xl:items-end xl:gap-4 animate-fadeIn">
          <select required value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20">
            <option value="">Select Vehicle</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>{v.regNumber} — {v.name}</option>
            ))}
          </select>
          <input required placeholder="Description (e.g. Oil Change)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <input type="number" placeholder="Cost" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <button type="submit" className="rounded-3xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.01]">Save (sets vehicle to In Shop)</button>
          {error && <p className="col-span-full rounded-3xl bg-rose-500/10 px-4 py-2 text-xs text-rose-200 ring-1 ring-rose-500/20">{error}</p>}
        </form>
      )}

      <div className="glass-card rounded-[28px] overflow-hidden animate-fadeIn">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-2">Vehicle</th>
              <th className="text-left px-4 py-2">Description</th>
              <th className="text-left px-4 py-2">Cost</th>
              <th className="text-left px-4 py-2">Date</th>
              <th className="text-left px-4 py-2">Status</th>
              <th className="text-left px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-t">
                <td className="px-4 py-2">{l.Vehicle?.regNumber}</td>
                <td className="px-4 py-2">{l.description}</td>
                <td className="px-4 py-2">₹{l.cost}</td>
                <td className="px-4 py-2">{l.date}</td>
                <td className="px-4 py-2"><StatusBadge status={l.status} /></td>
                <td className="px-4 py-2">
                  {l.status === "Open" && (
                    <button onClick={() => handleClose(l.id)} className="text-xs text-emerald-600 hover:underline">Close (restore vehicle)</button>
                  )}
                </td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">No maintenance records yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
