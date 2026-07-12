import { NavLink } from "react-router-dom";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/fleet", label: "Fleet" },
  { to: "/drivers", label: "Drivers" },
  { to: "/trips", label: "Trips" },
  { to: "/maintenance", label: "Maintenance" },
  { to: "/fuel-expenses", label: "Fuel & Expenses" },
  { to: "/reports", label: "Analytics" },
];

export default function Sidebar() {
  return (
    <aside className="w-72 shrink-0 overflow-hidden border-r border-white/10 bg-slate-950/95 text-slate-100 shadow-[8px_0_30px_-20px_rgba(15,23,42,0.45)] backdrop-blur-xl">
      <div className="px-7 py-6 border-b border-white/10">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-lg font-black text-slate-950 shadow-lg shadow-cyan-500/20">
            T
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">TransitOps</h1>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Control Center</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-6 space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-3xl px-5 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-slate-800 text-white shadow-[0_20px_50px_-30px_rgba(15,23,42,0.6)]"
                  : "text-slate-400 hover:bg-slate-900/80 hover:text-white"
              }`
            }
          >
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-cyan-400/75 group-hover:bg-cyan-300/90" />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-7 py-5 border-t border-white/10 text-xs text-slate-500">
        Smart dispatch, fuel, maintenance and reporting for your fleet.
      </div>
    </aside>
  );
}
