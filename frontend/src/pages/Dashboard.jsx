import { useEffect, useState } from "react";
import { getDashboardKpis } from "../api/reports";
import KpiCard from "../components/ui/KpiCard";
import { AreaChart, Area, ResponsiveContainer, PieChart, Pie, Cell, Tooltip, CartesianGrid, XAxis, YAxis } from "recharts";

const STATUS_COLORS = {
  Available: "#22c55e",
  "On Trip": "#0ea5e9",
  "In Shop": "#f59e0b",
  Retired: "#ef4444",
};

export default function Dashboard() {
  const [kpis, setKpis] = useState(null);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ region: "", type: "" });

  function loadDashboard(params = {}) {
    setError("");
    getDashboardKpis(params)
      .then((res) => setKpis(res.data))
      .catch(() => setError("Failed to load dashboard KPIs."));
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    loadDashboard(filters);
  }, [filters]);

  const filterableRegions = kpis?.filters?.regions ?? [];
  const filterableTypes = kpis?.filters?.types ?? [];

  return (
    <div className="space-y-8">
      <div className="rounded-[32px] border border-slate-200/70 bg-white/95 p-8 shadow-[0_28px_80px_rgba(15,23,42,0.08)] animate-fadeIn">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.32em] text-slate-500">Live operations</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-950">Fleet performance dashboard</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">Track fleet utilization, maintenance load, completed trips, and fuel efficiency across regions and vehicle types.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div className="rounded-3xl border border-slate-200/80 bg-slate-50 px-5 py-4 text-sm text-slate-700 shadow-sm shadow-slate-200">
              <div className="text-slate-500">Updated</div>
              <div className="mt-1 text-xl font-semibold text-slate-950">Just now</div>
            </div>
            <div className="flex flex-col gap-3 rounded-3xl border border-slate-200/80 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200">
              <div className="text-slate-500">Filters</div>
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  value={filters.region}
                  onChange={(e) => setFilters((prev) => ({ ...prev, region: e.target.value }))}
                  className="rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none shadow-sm"
                >
                  <option value="">All Regions</option>
                  {filterableRegions.map((region) => (
                    <option key={region} value={region}>{region}</option>
                  ))}
                </select>
                <select
                  value={filters.type}
                  onChange={(e) => setFilters((prev) => ({ ...prev, type: e.target.value }))}
                  className="rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none shadow-sm"
                >
                  <option value="">All Vehicle Types</option>
                  {filterableTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {error && <p className="rounded-3xl bg-red-500/10 border border-red-500/20 px-5 py-3 text-sm text-red-100">{error}</p>}

      {kpis ? (
        <>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-4">
            <KpiCard label="Active Vehicles" value={kpis.activeVehicles} />
            <KpiCard label="Available Vehicles" value={kpis.availableVehicles} />
            <KpiCard label="In Maintenance" value={kpis.vehiclesInMaintenance} />
            <KpiCard label="Active Trips" value={kpis.activeTrips} />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-4">
            <KpiCard label="Pending Trips" value={kpis.pendingTrips} />
            <KpiCard label="Drivers On Duty" value={kpis.driversOnDuty} />
            <KpiCard label="Fleet Utilization" value={kpis.fleetUtilization} suffix="%" />
            <KpiCard label="Fuel Efficiency" value={kpis.avgFuelEfficiency} suffix=" km/L" />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <div className="glass-card rounded-[28px] border-white/10 p-5 shadow-card animate-fadeIn">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs uppercase tracking-[0.22em] text-slate-400">Revenue</div>
                  <div className="mt-3 text-3xl font-semibold text-white">${kpis.totalRevenue.toLocaleString()}</div>
                </div>
                <div className="rounded-3xl bg-slate-900/90 px-4 py-2 text-sm text-slate-200">Avg. distance {kpis.avgTripDistance} km</div>
              </div>
              <p className="mt-4 text-sm text-slate-400">Completed trip revenue across selected fleet segments.</p>
            </div>

            <div className="glass-card rounded-[28px] border-white/10 p-5 shadow-card animate-fadeIn">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs uppercase tracking-[0.22em] text-slate-400">Maintenance spend</div>
                  <div className="mt-3 text-3xl font-semibold text-white">${kpis.maintenanceCost.toLocaleString()}</div>
                </div>
                <div className="rounded-3xl bg-slate-900/90 px-4 py-2 text-sm text-slate-200">Filtered fleet</div>
              </div>
              <p className="mt-4 text-sm text-slate-400">Total maintenance cost for the selected region or vehicle type.</p>
            </div>

            <div className="glass-card rounded-[28px] border-white/10 p-5 shadow-card animate-fadeIn">
              <div>
                <div className="text-xs uppercase tracking-[0.22em] text-slate-400">Utilization trend</div>
                <div className="mt-4 h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={kpis.breakdowns.status.map((entry, index) => ({
                      name: entry.name,
                      value: entry.count,
                    }))}>
                      <defs>
                        <linearGradient id="colorStatus" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                      <CartesianGrid stroke="#334155" strokeDasharray="3 3" vertical={false} />
                      <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "none" }} />
                      <Area type="monotone" dataKey="value" stroke="#0ea5e9" fillOpacity={1} fill="url(#colorStatus)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <div className="glass-card rounded-[28px] border-white/10 p-5 shadow-card animate-fadeIn">
              <div className="text-xs uppercase tracking-[0.22em] text-slate-400">Vehicle status mix</div>
              <div className="mt-5 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={kpis.breakdowns.status} dataKey="count" nameKey="name" innerRadius={48} outerRadius={88} paddingAngle={4}>
                      {kpis.breakdowns.status.map((entry) => (
                        <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || "#818cf8"} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "none" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-card rounded-[28px] border-white/10 p-5 shadow-card animate-fadeIn">
              <div className="text-xs uppercase tracking-[0.22em] text-slate-400">Type distribution</div>
              <div className="mt-5 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={kpis.breakdowns.type} dataKey="count" nameKey="name" innerRadius={48} outerRadius={88} paddingAngle={4}>
                      {kpis.breakdowns.type.map((entry, index) => (
                        <Cell key={entry.name} fill={["#38bdf8", "#22c55e", "#f59e0b", "#f97316"][index % 4]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "none" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-card rounded-[28px] border-white/10 p-5 shadow-card animate-fadeIn">
              <div className="text-xs uppercase tracking-[0.22em] text-slate-400">Region distribution</div>
              <div className="mt-5 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={kpis.breakdowns.region} dataKey="count" nameKey="name" innerRadius={48} outerRadius={88} paddingAngle={4}>
                      {kpis.breakdowns.region.map((entry, index) => (
                        <Cell key={entry.name} fill={["#60a5fa", "#34d399", "#fbbf24", "#f472b6"][index % 4]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "none" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      ) : (
        !error && (
          <div className="rounded-[32px] border border-white/10 bg-slate-900/70 p-8 text-slate-300 shadow-card">
            Loading KPIs...
          </div>
        )
      )}
    </div>
  );
}
