import { useEffect, useState } from "react";
import { getVehicles, createVehicle, retireVehicle } from "../api/vehicles";
import StatusBadge from "../components/ui/StatusBadge";
import { useAuth } from "../context/AuthContext";

const EMPTY_FORM = { regNumber: "", name: "", type: "Van", maxLoadCapacity: "", odometer: "", acquisitionCost: "", region: "" };

export default function VehicleRegistry() {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [filters, setFilters] = useState({ type: "", status: "", region: "" });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  const canManage = user?.role === "FleetManager";

  async function load() {
    const params = {};
    Object.entries(filters).forEach(([k, v]) => v && (params[k] = v));
    const res = await getVehicles(params);
    setVehicles(res.data);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await createVehicle({
        ...form,
        maxLoadCapacity: Number(form.maxLoadCapacity),
        odometer: Number(form.odometer) || 0,
        acquisitionCost: Number(form.acquisitionCost) || 0,
      });
      setForm(EMPTY_FORM);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create vehicle.");
    }
  }

  async function handleRetire(id) {
    if (!confirm("Retire this vehicle?")) return;
    try {
      await retireVehicle(id);
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to retire vehicle.");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold">Vehicle Registry</h2>
          <p className="text-sm text-gray-500">Master list of fleet vehicles</p>
        </div>
        {canManage && (
          <button
            onClick={() => setShowForm((s) => !s)}
            className="bg-brand text-white text-sm px-4 py-2 rounded-md hover:bg-brand-light"
          >
            {showForm ? "Cancel" : "+ Register Vehicle"}
          </button>
        )}
      </div>

      <div className="flex gap-3 mb-4">
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="text-sm border rounded-md px-3 py-1.5"
        >
          <option value="">Status: All</option>
          <option>Available</option>
          <option>On Trip</option>
          <option>In Shop</option>
          <option>Retired</option>
        </select>
        <input
          placeholder="Filter by type..."
          value={filters.type}
          onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          className="text-sm border rounded-md px-3 py-1.5"
        />
        <input
          placeholder="Filter by region..."
          value={filters.region}
          onChange={(e) => setFilters({ ...filters, region: e.target.value })}
          className="text-sm border rounded-md px-3 py-1.5"
        />
      </div>

      {showForm && canManage && (
        <form onSubmit={handleCreate} className="glass-card rounded-[28px] p-5 mb-5 grid gap-4 xl:grid-cols-3 xl:items-end xl:gap-4 animate-fadeIn">
          <input required placeholder="Reg. Number (unique)" value={form.regNumber} onChange={(e) => setForm({ ...form, regNumber: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <input required placeholder="Name / Model" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20">
            <option>Van</option>
            <option>Truck</option>
            <option>Bike</option>
            <option>Trailer</option>
          </select>
          <input required type="number" placeholder="Max Load Capacity (kg)" value={form.maxLoadCapacity} onChange={(e) => setForm({ ...form, maxLoadCapacity: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <input type="number" placeholder="Odometer" value={form.odometer} onChange={(e) => setForm({ ...form, odometer: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <input type="number" placeholder="Acquisition Cost" value={form.acquisitionCost} onChange={(e) => setForm({ ...form, acquisitionCost: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <input placeholder="Region" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <button type="submit" className="rounded-3xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.01]">Save Vehicle</button>
          {error && <p className="col-span-full rounded-3xl bg-rose-500/10 px-4 py-2 text-xs text-rose-200 ring-1 ring-rose-500/20">{error}</p>}
        </form>
      )}

      <div className="glass-card rounded-[28px] overflow-hidden animate-fadeIn">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-2">Reg. Number</th>
              <th className="text-left px-4 py-2">Name</th>
              <th className="text-left px-4 py-2">Type</th>
              <th className="text-left px-4 py-2">Max Load</th>
              <th className="text-left px-4 py-2">Odometer</th>
              <th className="text-left px-4 py-2">Region</th>
              <th className="text-left px-4 py-2">Status</th>
              {canManage && <th className="text-left px-4 py-2">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v) => (
              <tr key={v.id} className="border-t">
                <td className="px-4 py-2 font-medium">{v.regNumber}</td>
                <td className="px-4 py-2">{v.name}</td>
                <td className="px-4 py-2">{v.type}</td>
                <td className="px-4 py-2">{v.maxLoadCapacity} kg</td>
                <td className="px-4 py-2">{v.odometer} km</td>
                <td className="px-4 py-2">{v.region}</td>
                <td className="px-4 py-2"><StatusBadge status={v.status} /></td>
                {canManage && (
                  <td className="px-4 py-2">
                    {v.status !== "Retired" && (
                      <button onClick={() => handleRetire(v.id)} className="text-xs text-red-600 hover:underline">
                        Retire
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {vehicles.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-gray-400">No vehicles found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
