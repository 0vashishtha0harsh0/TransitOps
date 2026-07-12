import { useEffect, useState } from "react";
import { getTrips, createTrip, dispatchTrip, completeTrip, cancelTrip } from "../api/trips";
import { getDispatchPoolVehicles } from "../api/vehicles";
import { getDispatchPoolDrivers } from "../api/drivers";
import StatusBadge from "../components/ui/StatusBadge";

const EMPTY_FORM = { source: "", destination: "", vehicleId: "", driverId: "", cargoWeight: "", plannedDistance: "", revenue: "" };

export default function TripDispatcher() {
  const [trips, setTrips] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  async function loadAll() {
    const [tripsRes, vehiclesRes, driversRes] = await Promise.all([
      getTrips(),
      getDispatchPoolVehicles(),
      getDispatchPoolDrivers(),
    ]);
    setTrips(tripsRes.data);
    setVehicles(vehiclesRes.data);
    setDrivers(driversRes.data);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await createTrip({
        ...form,
        cargoWeight: Number(form.cargoWeight),
        plannedDistance: Number(form.plannedDistance),
        revenue: Number(form.revenue) || 0,
      });
      setForm(EMPTY_FORM);
      setShowForm(false);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create trip.");
    }
  }

  async function handleAction(action, id) {
    try {
      if (action === "dispatch") await dispatchTrip(id);
      if (action === "cancel") await cancelTrip(id);
      if (action === "complete") {
        const finalOdometer = prompt("Enter final odometer reading:");
        const fuelConsumed = prompt("Enter fuel consumed (liters):");
        if (finalOdometer === null) return;
        await completeTrip(id, { finalOdometer: Number(finalOdometer), fuelConsumed: Number(fuelConsumed) || 0 });
      }
      loadAll();
    } catch (err) {
      alert(err.response?.data?.message || `Failed to ${action} trip.`);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold">Trip Dispatcher</h2>
          <p className="text-sm text-gray-500">Create, dispatch, complete, and cancel trips</p>
        </div>
        <button onClick={() => setShowForm((s) => !s)} className="bg-brand text-white text-sm px-4 py-2 rounded-md hover:bg-brand-light">
          {showForm ? "Cancel" : "+ New Trip"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="glass-card rounded-[28px] p-5 mb-5 grid gap-4 xl:grid-cols-3 xl:items-end xl:gap-4 animate-fadeIn">
          <input required placeholder="Source" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <input required placeholder="Destination" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <input required type="number" placeholder="Cargo Weight (kg)" value={form.cargoWeight} onChange={(e) => setForm({ ...form, cargoWeight: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />

          <select required value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20">
            <option value="">Select Available Vehicle</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>{v.regNumber} — {v.name} (max {v.maxLoadCapacity}kg)</option>
            ))}
          </select>

          <select required value={form.driverId} onChange={(e) => setForm({ ...form, driverId: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20">
            <option value="">Select Available Driver</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>{d.name} — {d.licenseCategory}</option>
            ))}
          </select>

          <input required type="number" placeholder="Planned Distance (km)" value={form.plannedDistance} onChange={(e) => setForm({ ...form, plannedDistance: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <input type="number" placeholder="Expected Revenue (optional)" value={form.revenue} onChange={(e) => setForm({ ...form, revenue: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />

          <button type="submit" className="rounded-3xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.01]">Create Trip (Draft)</button>
          {error && <p className="col-span-full rounded-3xl bg-rose-500/10 px-4 py-2 text-xs text-rose-200 ring-1 ring-rose-500/20">{error}</p>}
        </form>
      )}

      <div className="glass-card rounded-[28px] overflow-hidden animate-fadeIn">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-2">Route</th>
              <th className="text-left px-4 py-2">Vehicle</th>
              <th className="text-left px-4 py-2">Driver</th>
              <th className="text-left px-4 py-2">Cargo</th>
              <th className="text-left px-4 py-2">Status</th>
              <th className="text-left px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {trips.map((t) => (
              <tr key={t.id} className="border-t">
                <td className="px-4 py-2">{t.source} → {t.destination}</td>
                <td className="px-4 py-2">{t.Vehicle?.regNumber}</td>
                <td className="px-4 py-2">{t.Driver?.name}</td>
                <td className="px-4 py-2">{t.cargoWeight} kg</td>
                <td className="px-4 py-2"><StatusBadge status={t.status} /></td>
                <td className="px-4 py-2 space-x-2">
                  {t.status === "Draft" && (
                    <>
                      <button onClick={() => handleAction("dispatch", t.id)} className="text-xs text-emerald-600 hover:underline">Dispatch</button>
                      <button onClick={() => handleAction("cancel", t.id)} className="text-xs text-red-600 hover:underline">Cancel</button>
                    </>
                  )}
                  {t.status === "Dispatched" && (
                    <>
                      <button onClick={() => handleAction("complete", t.id)} className="text-xs text-emerald-600 hover:underline">Complete</button>
                      <button onClick={() => handleAction("cancel", t.id)} className="text-xs text-red-600 hover:underline">Cancel</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {trips.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">No trips yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
