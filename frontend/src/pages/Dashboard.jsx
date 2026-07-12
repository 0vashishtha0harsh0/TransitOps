import { useEffect, useState } from "react";
import { getDashboardKpis } from "../api/reports";
import KpiCard from "../components/ui/KpiCard";

export default function Dashboard() {
  const [kpis, setKpis] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getDashboardKpis()
      .then((res) => setKpis(res.data))
      .catch(() => setError("Failed to load dashboard KPIs."));
  }, []);

  return (
    <div className="space-y-8">
      <div className="glass-card rounded-[32px] border-white/10 p-8 shadow-card animate-fadeIn">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.32em] text-cyan-300/70">Live operations</p>
            <h2 className="mt-2 text-3xl font-semibold text-white">Fleet performance dashboard</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">Track fleet utilization, maintenance load, trips in progress, and real-time dispatch efficiency from one command center.</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-slate-900/80 px-5 py-4 text-sm text-slate-200 shadow-lg shadow-black/20">
            <div className="text-slate-400">Updated</div>
            <div className="mt-1 text-xl font-semibold text-white">Just now</div>
          </div>
        </div>
      </div>

      {error && <p className="rounded-3xl bg-red-500/10 border border-red-500/20 px-5 py-3 text-sm text-red-100">{error}</p>}

      {kpis ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-4">
          <KpiCard label="Active Vehicles" value={kpis.activeVehicles} />
          <KpiCard label="Available Vehicles" value={kpis.availableVehicles} />
          <KpiCard label="Maintenance Vehicles" value={kpis.vehiclesInMaintenance} />
          <KpiCard label="Active Trips" value={kpis.activeTrips} />
          <KpiCard label="Pending Trips" value={kpis.pendingTrips} />
          <KpiCard label="Drivers On Duty" value={kpis.driversOnDuty} />
          <KpiCard label="Fleet Utilization" value={kpis.fleetUtilization} suffix="%" />
        </div>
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
