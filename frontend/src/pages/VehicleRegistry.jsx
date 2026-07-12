import { useEffect, useMemo, useState } from "react";
import { getVehicles, createVehicle, updateVehicle, retireVehicle } from "../api/vehicles";
import StatusBadge from "../components/ui/StatusBadge";
import Modal from "../components/ui/Modal";
import { useAuth } from "../context/AuthContext";

const EMPTY_FORM = { regNumber: "", name: "", type: "Van", maxLoadCapacity: "", odometer: "", acquisitionCost: "", region: "" };

export default function VehicleRegistry() {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [filters, setFilters] = useState({ type: "", status: "", region: "" });
  const [vehicleSearch, setVehicleSearch] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "asc" });
  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  function toggleSort(key) {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  }

  const canManage = user?.role === "FleetManager";
  const isEditing = Boolean(editingVehicle);

  async function load() {
    const params = {};
    Object.entries(filters).forEach(([k, v]) => v && (params[k] = v));
    const res = await getVehicles(params);
    setVehicles(res.data);
  }

  function openCreateForm() {
    setEditingVehicle(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowForm(true);
  }

  function startEdit(vehicle) {
    setEditingVehicle(vehicle);
    setForm({
      regNumber: vehicle.regNumber,
      name: vehicle.name,
      type: vehicle.type,
      maxLoadCapacity: vehicle.maxLoadCapacity?.toString() || "",
      odometer: vehicle.odometer?.toString() || "",
      acquisitionCost: vehicle.acquisitionCost?.toString() || "",
      region: vehicle.region || "",
    });
    setError("");
    setShowForm(true);
  }

  function cancelEdit() {
    setEditingVehicle(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowForm(false);
  }

  const filteredVehicles = useMemo(() => {
    const normalizedQuery = vehicleSearch.trim().toLowerCase();
    let list = vehicles.filter((v) => {
      if (!normalizedQuery) return true;
      const values = [v.regNumber, v.name, v.type, v.region, v.status].filter(Boolean).join(" ").toLowerCase();
      return values.includes(normalizedQuery);
    });

    if (sortConfig.key) {
      list = [...list].sort((a, b) => {
        const aValue = a[sortConfig.key] ?? "";
        const bValue = b[sortConfig.key] ?? "";
        if (typeof aValue === "number" || typeof bValue === "number") {
          return sortConfig.direction === "asc" ? aValue - bValue : bValue - aValue;
        }
        return sortConfig.direction === "asc"
          ? String(aValue).localeCompare(String(bValue))
          : String(bValue).localeCompare(String(aValue));
      });
    }

    return list;
  }, [vehicles, vehicleSearch, sortConfig]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const payload = {
        regNumber: form.regNumber,
        name: form.name,
        type: form.type,
        maxLoadCapacity: Number(form.maxLoadCapacity),
        odometer: Number(form.odometer) || 0,
        acquisitionCost: Number(form.acquisitionCost) || 0,
        region: form.region,
      };

      if (isEditing) {
        await updateVehicle(editingVehicle.id, payload);
      } else {
        await createVehicle(payload);
      }

      cancelEdit();
      load();
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${isEditing ? "update" : "create"} vehicle.`);
    }
  }

  async function handleRetire(id) {
    if (!confirm("Retire this vehicle?")) return;
    try {
      await retireVehicle(id);
      if (editingVehicle?.id === id) cancelEdit();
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
            onClick={openCreateForm}
            className="bg-brand text-white text-sm px-4 py-2 rounded-md hover:bg-brand-light"
          >
            {showForm ? (isEditing ? "Editing Vehicle" : "New Vehicle") : "+ Register Vehicle"}
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3 mb-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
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
        <input
          value={vehicleSearch}
          onChange={(e) => setVehicleSearch(e.target.value)}
          placeholder="Search vehicles..."
          className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-2 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
        />
      </div>

      <Modal
        open={showForm && canManage}
        onClose={cancelEdit}
        title={isEditing ? "Edit Vehicle" : "New Vehicle"}
        description={isEditing ? "Update fleet vehicle details" : "Register a new vehicle for the fleet"}
      >
        <form onSubmit={handleSubmit} className="grid gap-4 xl:grid-cols-3 xl:items-end xl:gap-4">
          <input autoFocus required placeholder="Reg. Number (unique)" value={form.regNumber} onChange={(e) => setForm({ ...form, regNumber: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <input required placeholder="Name / Model" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20">
            <option>Van</option>
            <option>Truck</option>
            <option>Bike</option>
            <option>Trailer</option>
          </select>
          <input required type="text" inputMode="numeric" placeholder="Max Load Capacity (kg)" value={form.maxLoadCapacity} onChange={(e) => setForm({ ...form, maxLoadCapacity: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <input type="text" inputMode="numeric" placeholder="Odometer" value={form.odometer} onChange={(e) => setForm({ ...form, odometer: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <input type="text" inputMode="numeric" placeholder="Acquisition Cost" value={form.acquisitionCost} onChange={(e) => setForm({ ...form, acquisitionCost: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
          <select value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20">
            <option value="">Select region</option>
            <option value="North">North</option>
            <option value="South">South</option>
            <option value="East">East</option>
            <option value="West">West</option>
          </select>
          <div className="flex items-center gap-3">
            <button type="submit" className="rounded-3xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.01]">
              {isEditing ? "Update Vehicle" : "Save Vehicle"}
            </button>
            {isEditing && (
              <button type="button" onClick={cancelEdit} className="rounded-3xl border border-white/10 bg-slate-900/80 px-6 py-3 text-sm text-slate-200 hover:bg-slate-900">
                Cancel
              </button>
            )}
          </div>
          {error && <p className="col-span-full rounded-3xl bg-rose-500/10 px-4 py-2 text-xs text-rose-200 ring-1 ring-rose-500/20">{error}</p>}
        </form>
      </Modal>

      <div className="glass-card rounded-[28px] overflow-hidden animate-fadeIn">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("regNumber") }>
                Reg. Number
              </th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("name") }>
                Name
              </th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("type") }>
                Type
              </th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("maxLoadCapacity") }>
                Max Load
              </th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("odometer") }>
                Odometer
              </th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("region") }>
                Region
              </th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("status") }>
                Status
              </th>
              {canManage && <th className="text-left px-4 py-2">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filteredVehicles.map((v) => (
              <tr key={v.id} className="border-t">
                <td className="px-4 py-2 font-medium">{v.regNumber}</td>
                <td className="px-4 py-2">{v.name}</td>
                <td className="px-4 py-2">{v.type}</td>
                <td className="px-4 py-2">{v.maxLoadCapacity} kg</td>
                <td className="px-4 py-2">{v.odometer} km</td>
                <td className="px-4 py-2">{v.region}</td>
                <td className="px-4 py-2"><StatusBadge status={v.status} /></td>
                {canManage && (
                  <td className="px-4 py-2 space-x-3">
                    <button onClick={() => startEdit(v)} className="text-xs text-blue-500 hover:underline">
                      Edit
                    </button>
                    {v.status !== "Retired" && (
                      <button onClick={() => handleRetire(v.id)} className="text-xs text-red-600 hover:underline">
                        Retire
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {filteredVehicles.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-gray-400">No vehicles match the search.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
