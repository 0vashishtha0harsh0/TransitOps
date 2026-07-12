import { useEffect, useState } from "react";
import { getFuelLogs, createFuelLog, getExpenses, createExpense } from "../api/fuel";
import { getVehicles } from "../api/vehicles";

export default function FuelExpenses() {
  const [fuelLogs, setFuelLogs] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [tab, setTab] = useState("fuel");

  const [fuelForm, setFuelForm] = useState({ vehicleId: "", liters: "", cost: "" });
  const [expenseForm, setExpenseForm] = useState({ vehicleId: "", type: "Toll", amount: "", notes: "" });
  const [error, setError] = useState("");

  async function loadAll() {
    const [fuelRes, expenseRes, vehiclesRes] = await Promise.all([getFuelLogs(), getExpenses(), getVehicles()]);
    setFuelLogs(fuelRes.data);
    setExpenses(expenseRes.data);
    setVehicles(vehiclesRes.data);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleFuelSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await createFuelLog({ ...fuelForm, liters: Number(fuelForm.liters), cost: Number(fuelForm.cost) });
      setFuelForm({ vehicleId: "", liters: "", cost: "" });
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to log fuel entry.");
    }
  }

  async function handleExpenseSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await createExpense({ ...expenseForm, amount: Number(expenseForm.amount) });
      setExpenseForm({ vehicleId: "", type: "Toll", amount: "", notes: "" });
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to log expense.");
    }
  }

  return (
    <div>
      <h2 className="text-xl font-bold mb-1">Fuel & Expense Management</h2>
      <p className="text-sm text-gray-500 mb-4">Record fuel logs and other operational expenses</p>

      <div className="flex gap-2 mb-4">
        <button onClick={() => setTab("fuel")} className={`text-sm px-4 py-1.5 rounded-md ${tab === "fuel" ? "bg-brand text-white" : "bg-white border"}`}>Fuel Logs</button>
        <button onClick={() => setTab("expenses")} className={`text-sm px-4 py-1.5 rounded-md ${tab === "expenses" ? "bg-brand text-white" : "bg-white border"}`}>Expenses</button>
      </div>

      {tab === "fuel" && (
        <>
          <form onSubmit={handleFuelSubmit} className="glass-card rounded-[28px] p-5 mb-5 grid gap-4 xl:grid-cols-4 xl:items-end animate-fadeIn">
            <select required value={fuelForm.vehicleId} onChange={(e) => setFuelForm({ ...fuelForm, vehicleId: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20">
              <option value="">Select Vehicle</option>
              {vehicles.map((v) => <option key={v.id} value={v.id}>{v.regNumber}</option>)}
            </select>
            <input required type="number" placeholder="Liters" value={fuelForm.liters} onChange={(e) => setFuelForm({ ...fuelForm, liters: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
            <input required type="number" placeholder="Cost" value={fuelForm.cost} onChange={(e) => setFuelForm({ ...fuelForm, cost: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
            <button type="submit" className="rounded-3xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.01]">Add Fuel Log</button>
          </form>

          <div className="glass-card rounded-[28px] overflow-hidden animate-fadeIn">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr><th className="text-left px-4 py-2">Vehicle</th><th className="text-left px-4 py-2">Liters</th><th className="text-left px-4 py-2">Cost</th><th className="text-left px-4 py-2">Date</th></tr>
              </thead>
              <tbody>
                {fuelLogs.map((f) => (
                  <tr key={f.id} className="border-t">
                    <td className="px-4 py-2">{f.Vehicle?.regNumber}</td>
                    <td className="px-4 py-2">{f.liters} L</td>
                    <td className="px-4 py-2">₹{f.cost}</td>
                    <td className="px-4 py-2">{f.date}</td>
                  </tr>
                ))}
                {fuelLogs.length === 0 && <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-400">No fuel logs yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "expenses" && (
        <>
          <form onSubmit={handleExpenseSubmit} className="glass-card rounded-[28px] p-5 mb-5 grid gap-4 xl:grid-cols-4 xl:items-end animate-fadeIn">
            <select required value={expenseForm.vehicleId} onChange={(e) => setExpenseForm({ ...expenseForm, vehicleId: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20">
              <option value="">Select Vehicle</option>
              {vehicles.map((v) => <option key={v.id} value={v.id}>{v.regNumber}</option>)}
            </select>
            <select value={expenseForm.type} onChange={(e) => setExpenseForm({ ...expenseForm, type: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20">
              <option>Toll</option>
              <option>Fine</option>
              <option>Other</option>
            </select>
            <input required type="number" placeholder="Amount" value={expenseForm.amount} onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })} className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
            <button type="submit" className="rounded-3xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.01]">Add Expense</button>
          </form>

          <div className="glass-card rounded-[28px] overflow-hidden animate-fadeIn">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr><th className="text-left px-4 py-2">Vehicle</th><th className="text-left px-4 py-2">Type</th><th className="text-left px-4 py-2">Amount</th><th className="text-left px-4 py-2">Date</th></tr>
              </thead>
              <tbody>
                {expenses.map((ex) => (
                  <tr key={ex.id} className="border-t">
                    <td className="px-4 py-2">{ex.Vehicle?.regNumber}</td>
                    <td className="px-4 py-2">{ex.type}</td>
                    <td className="px-4 py-2">₹{ex.amount}</td>
                    <td className="px-4 py-2">{ex.date}</td>
                  </tr>
                ))}
                {expenses.length === 0 && <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-400">No expenses yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {error && <p className="text-xs text-red-600 mt-3">{error}</p>}
    </div>
  );
}
