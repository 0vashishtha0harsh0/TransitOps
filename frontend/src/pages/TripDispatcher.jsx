import { useEffect, useState, useMemo } from "react";
import { getTrips, createTrip, dispatchTrip, completeTrip, cancelTrip } from "../api/trips";
import { getDispatchPoolVehicles } from "../api/vehicles";
import { getDispatchPoolDrivers } from "../api/drivers";
import StatusBadge from "../components/ui/StatusBadge";
import Modal from "../components/ui/Modal";

const EMPTY_FORM = { source: "", destination: "", vehicleId: "", driverId: "", cargoWeight: "", plannedDistance: "", revenue: "" };
const EMPTY_COMPLETE_FORM = { finalOdometer: "", fuelConsumed: "" };

export default function TripDispatcher() {
  const [trips, setTrips] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [completeError, setCompleteError] = useState("");
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [completeForm, setCompleteForm] = useState(EMPTY_COMPLETE_FORM);
  const [tripSearch, setTripSearch] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "asc" });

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

  function toggleSort(key) {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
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

  function resetCompleteModal() {
    setCompleteError("");
    setCompleteForm(EMPTY_COMPLETE_FORM);
    setSelectedTrip(null);
    setShowCompleteModal(false);
  }

  async function handleAction(action, id) {
    try {
      if (action === "dispatch") await dispatchTrip(id);
      if (action === "cancel") await cancelTrip(id);
      if (action === "complete") {
        const trip = trips.find((t) => t.id === id);
        if (!trip) return;
        setSelectedTrip(trip);
        setCompleteError("");
        setCompleteForm(EMPTY_COMPLETE_FORM);
        setShowCompleteModal(true);
        return;
      }
      loadAll();
    } catch (err) {
      alert(err.response?.data?.message || `Failed to ${action} trip.`);
    }
  }

  async function handleCompleteSubmit(e) {
    e.preventDefault();
    if (!selectedTrip) return;
    setCompleteError("");

    try {
      await completeTrip(selectedTrip.id, {
        finalOdometer: Number(completeForm.finalOdometer),
        fuelConsumed: Number(completeForm.fuelConsumed) || 0,
      });
      resetCompleteModal();
      loadAll();
    } catch (err) {
      setCompleteError(err.response?.data?.message || "Failed to complete trip.");
    }
  }

  const filteredTrips = useMemo(() => {
    const normalizedQuery = tripSearch.trim().toLowerCase();
    let list = trips.filter((t) => {
      if (!normalizedQuery) return true;
      const values = [t.source, t.destination, t.status, t.Vehicle?.regNumber, t.Driver?.name]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return values.includes(normalizedQuery);
    });

    if (sortConfig.key) {
      list = [...list].sort((a, b) => {
        const getValue = (item) => {
          if (sortConfig.key === "vehicle") return item.Vehicle?.regNumber || "";
          if (sortConfig.key === "driver") return item.Driver?.name || "";
          return item[sortConfig.key] ?? "";
        };

        const aValue = getValue(a);
        const bValue = getValue(b);

        if (typeof aValue === "number" || typeof bValue === "number") {
          return sortConfig.direction === "asc" ? aValue - bValue : bValue - aValue;
        }
        return sortConfig.direction === "asc"
          ? String(aValue).localeCompare(String(bValue))
          : String(bValue).localeCompare(String(aValue));
      });
    }

    return list;
  }, [trips, tripSearch, sortConfig]);

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold">Trip Dispatcher</h2>
          <p className="text-sm text-gray-500">Create, dispatch, complete, and cancel trips</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            value={tripSearch}
            onChange={(e) => setTripSearch(e.target.value)}
            placeholder="Search trips..."
            className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-2 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
          />
          <button onClick={() => setShowForm((s) => !s)} className="bg-brand text-white text-sm px-4 py-2 rounded-md hover:bg-brand-light">
            {showForm ? "Cancel" : "+ New Trip"}
          </button>
        </div>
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
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("source") }>
                Route
              </th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("vehicle") }>
                Vehicle
              </th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("driver") }>
                Driver
              </th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("cargoWeight") }>
                Cargo
              </th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("status") }>
                Status
              </th>
              <th className="text-left px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTrips.map((t) => (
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
            {filteredTrips.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">No trips match the search.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={showCompleteModal}
        onClose={resetCompleteModal}
        title="Complete Trip"
        description={selectedTrip ? `Complete trip from ${selectedTrip.source} to ${selectedTrip.destination}` : "Complete the dispatched trip."}
      >
        <form onSubmit={handleCompleteSubmit} className="grid gap-4">
          <input
            required
            type="number"
            min="0"
            placeholder="Final odometer reading"
            value={completeForm.finalOdometer}
            onChange={(e) => setCompleteForm({ ...completeForm, finalOdometer: e.target.value })}
            className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
          />
          <input
            type="number"
            min="0"
            placeholder="Fuel consumed (liters)"
            value={completeForm.fuelConsumed}
            onChange={(e) => setCompleteForm({ ...completeForm, fuelConsumed: e.target.value })}
            className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={resetCompleteModal} className="rounded-3xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-slate-200 hover:bg-slate-800">
              Cancel
            </button>
            <button type="submit" className="rounded-3xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 py-3 text-sm font-semibold text-slate-950 hover:scale-[1.01]">
              Complete Trip
            </button>
          </div>
          {completeError && <p className="rounded-3xl bg-rose-500/10 px-4 py-2 text-xs text-rose-200 ring-1 ring-rose-500/20">{completeError}</p>}
        </form>
      </Modal>
    </div>
  );
}
