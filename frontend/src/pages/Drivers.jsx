import { useEffect, useMemo, useState } from "react";
import { getDrivers, createDriver, updateDriver, suspendDriver } from "../api/drivers";
import Modal from "../components/ui/Modal";
import StatusBadge from "../components/ui/StatusBadge";

const EMPTY = { name: "", licenseNumber: "", licenseCategory: "", status: "Available" };

export default function Drivers() {
  const [drivers, setDrivers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [search, setSearch] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "asc" });

  async function load() {
    const res = await getDrivers();
    setDrivers(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  function toggleSort(key) {
    setSortConfig((prev) => ({ key, direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (editing) {
      await updateDriver(editing.id, form);
    } else {
      await createDriver(form);
    }
    setForm(EMPTY);
    setEditing(null);
    setShowForm(false);
    load();
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete driver?")) return;
    await suspendDriver(id);
    load();
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = drivers.filter((d) => {
      if (!q) return true;
      return [d.name, d.licenseNumber, d.status].filter(Boolean).join(" ").toLowerCase().includes(q);
    });

    if (sortConfig.key) {
      list = [...list].sort((a, b) => {
        const av = a[sortConfig.key] ?? "";
        const bv = b[sortConfig.key] ?? "";
        return sortConfig.direction === "asc" ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
      });
    }

    return list;
  }, [drivers, search, sortConfig]);

  function sortIndicator(key) {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === "asc" ? " ▲" : " ▼";
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold">Drivers</h2>
          <p className="text-sm text-muted">Manage driver registry</p>
        </div>
        <div className="flex items-center gap-3">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search drivers..." className="sketch-input max-w-sm" />
          <button onClick={() => { setShowForm(true); setEditing(null); setForm(EMPTY); }} className="btn-primary">+ New Driver</button>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("name")}>Name{sortIndicator("name")}</th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("licenseNumber")}>License{sortIndicator("licenseNumber")}</th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("licenseCategory")}>Category{sortIndicator("licenseCategory")}</th>
              <th className="cursor-pointer text-left px-4 py-2" onClick={() => toggleSort("status")}>Status{sortIndicator("status")}</th>
              <th className="text-left px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((d) => (
              <tr key={d.id} className="border-t">
                <td className="px-4 py-2">{d.name}</td>
                <td className="px-4 py-2">{d.licenseNumber}</td>
                <td className="px-4 py-2">{d.licenseCategory}</td>
                <td className="px-4 py-2"><StatusBadge status={d.status} /></td>
                <td className="px-4 py-2 space-x-2">
                  <button onClick={() => { setShowForm(true); setEditing(d); setForm({ name: d.name, licenseNumber: d.licenseNumber, licenseCategory: d.licenseCategory, status: d.status }); }} className="text-xs text-cyan-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(d.id)} className="text-xs text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-muted">No drivers match the search.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? "Edit Driver" : "New Driver"}>
        <form onSubmit={handleSubmit} className="grid gap-3">
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" className="sketch-input" />
          <input required value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} placeholder="License number" className="sketch-input" />
          <input required value={form.licenseCategory} onChange={(e) => setForm({ ...form, licenseCategory: e.target.value })} placeholder="License category (e.g., C1)" className="sketch-input" />
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="sketch-input">
            <option>Available</option>
            <option>Off Duty</option>
            <option>Suspended</option>
          </select>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary">Save</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
