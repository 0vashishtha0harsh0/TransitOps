import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const links = [
  { to: "/dashboard", label: "Dashboard", roles: ["FleetManager", "Dispatcher", "SafetyOfficer", "FinancialAnalyst"] },
  { to: "/fleet", label: "Fleet", roles: ["FleetManager"] },
  { to: "/drivers", label: "Drivers", roles: ["FleetManager", "SafetyOfficer"] },
  { to: "/trips", label: "Trips", roles: ["FleetManager", "Dispatcher"] },
  { to: "/maintenance", label: "Maintenance", roles: ["FleetManager"] },
  { to: "/fuel-expenses", label: "Fuel & Expenses", roles: ["FleetManager", "FinancialAnalyst"] },
  { to: "/reports", label: "Analytics", roles: ["FleetManager", "FinancialAnalyst"] },
];

export default function Sidebar() {
  const { user } = useAuth();
  const role = user?.role;

  return (
    <aside className="sidebar-panel w-80 shrink-0 overflow-hidden px-6 py-6 text-slate-100">
      <div className="mb-8 flex items-center gap-4 rounded-[28px] bg-slate-950/90 p-5 shadow-[0_20px_50px_rgba(15,23,42,0.18)]">
        <div className="grid h-14 w-14 place-items-center rounded-3xl bg-gradient-to-br from-blue-500 to-cyan-500 text-lg font-semibold text-white shadow-xl">
          T
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-white">TransitOps</h1>
          <p className="mt-1 text-xs uppercase tracking-[0.28em] text-slate-400">Control Center</p>
        </div>
      </div>

      <nav className="flex flex-col gap-2">
        {links
          .filter((link) => link.roles.includes(role))
          .map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'sidebar-link-active text-slate-950' : 'text-slate-300 hover:text-white'}`
              }
            >
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-blue-400 transition ${isActive ? 'bg-blue-500' : 'group-hover:bg-blue-300'}" />
              {link.label}
            </NavLink>
          ))}
      </nav>

      <div className="mt-10 rounded-[28px] border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600 shadow-card">
        <div className="text-sm font-semibold text-slate-900">Fleet hub</div>
        <p className="mt-2 leading-6 text-slate-500">Smart dispatch, fuel, maintenance and reporting for your fleet.</p>
      </div>
    </aside>
  );
}
