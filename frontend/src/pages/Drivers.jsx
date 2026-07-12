import { useEffect, useMemo, useState } from "react";
import { getDrivers, createDriver, updateDriver, suspendDriver } from "../api/drivers";
import StatusBadge from "../components/ui/StatusBadge";
import Modal from "../components/ui/Modal";
import { useAuth } from "../context/AuthContext";

const EMPTY_FORM = { name: "", licenseNumber: "", licenseCategory: "LMV", licenseExpiryDate: "", contactNumber: "", safetyScore: 100 };

export default function Drivers() {
  const { user } = useAuth();
  const [drivers, setDrivers] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [driverSearch, setDriverSearch] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "asc" });
  const [showForm, setShowForm] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  function toggleSort(key) {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  }

  const canManage = user?.role === "SafetyOfficer" || user?.role === "FleetManager";
  const today = new Date().toISOString().slice(0, 10);
  const isEditing = Boolean(editingDriver);

  async function load() {
    const params = {};
    if (statusFilter) params.status = statusFilter;
    const res = await getDrivers(params);
    setDrivers(res.data);
  }

  function openCreateForm() {
    setEditingDriver(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowForm(true);
  }

  function startEdit(driver) {
    setEditingDriver(driver);
    setForm({
      name: driver.name,
      licenseNumber: driver.licenseNumber,
      licenseCategory: driver.licenseCategory,
      licenseExpiryDate: driver.licenseExpiryDate,
      contactNumber: driver.contactNumber,
      safetyScore: driver.safetyScore?.toString() || "100",
    });
    setError("");
    setShowForm(true);
  }

  function cancelEdit() {
    setEditingDriver(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowForm(false);
  }

  const filteredDrivers = useMemo(() => {
    const normalizedQuery = driverSearch.trim().toLowerCase();
    let list = drivers.filter((d) => {
      if (!normalizedQuery) return true;
      const values = [d.name, d.licenseNumber, d.licenseCategory, d.status].filter(Boolean).join(" ").toLowerCase();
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
  }, [drivers, driverSearch, sortConfig]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const payload = {
        name: form.name,
        licenseNumber: form.licenseNumber,
        licenseCategory: form.licenseCategory,
        licenseExpiryDate: form.licenseExpiryDate,
        contactNumber: form.contactNumber,
        safetyScore: Number(form.safetyScore),
      };

      if (isEditing) {
        await updateDriver(editingDriver.id, payload);
      } else {
        await createDriver(payload);
      }

      cancelEdit();
      load();
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${isEditing ? "update" : "create"} driver.`);
    }
  }

  async function handleSuspend(id) {
    if (!confirm("Suspend this driver?")) return;
    try {
      await suspendDriver(id);
      if (editingDriver?.id === id) cancelEdit();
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
          <button onClick={openCreateForm} className="bg-brand text-white text-sm px-4 py-2 rounded-md hover:bg-brand-light">
            {showForm ? (isEditing ? "Editing Driver" : "New Driver") : "+ Add Driver"}
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-4">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="text-sm border rounded-md px-3 py-1.5">
          <option value="">Status: All</option>
          <option>Available</option>
          <option>On Trip</option>
          <option>Off Duty</option>
          <option>Suspended</option>
        </select>
        <input
          value={driverSearch}
          onChange={(e) => setDriverSearch(e.target.value)}
          placeholder="Search drivers..."
          className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-2 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
        />
      </div>

      <Modal
        open={showForm && canManage}
        onClose={cancelEdit}
        title={isEditing ? "Edit Driver" : "New Driver"}
        description={isEditing ? "Update driver credentials and safety profile" : "Register a new driver"}
      >
        <form onSubmit={handleSubmit} className="grid gap-4 xl:grid-cols-3 xl:items-end xl:gap-4">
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
          <div className="flex items-center gap-3">
            <button type="submit" className="rounded-3xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.01]">
              {isEditing ? "Update Driver" : "Save Driver"}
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
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("name") }>
                Name
              </th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("licenseNumber") }>
                License No.
              </th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("licenseCategory") }>
                Category
              </th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("licenseExpiryDate") }>
                Expiry
              </th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("safetyScore") }>
                Safety Score
              </th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("status") }>
                Status
              </th>
              {canManage && <th className="text-left px-4 py-2">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filteredDrivers.map((d) => {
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
                    <td className="px-4 py-2 space-x-3">
                      <button onClick={() => startEdit(d)} className="text-xs text-blue-500 hover:underline">
                        Edit
                      </button>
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
            {filteredDrivers.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-400">No drivers match the search.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
