import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import VehicleRegistry from "./pages/VehicleRegistry";
import Drivers from "./pages/Drivers";
import TripDispatcher from "./pages/TripDispatcher";
import Maintenance from "./pages/Maintenance";
import FuelExpenses from "./pages/FuelExpenses";
import Reports from "./pages/Reports";
import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./components/layout/ProtectedRoute";

function withLayout(Page, roles = []) {
  return (
    <ProtectedRoute roles={roles}>
      <AppLayout>
        <Page />
      </AppLayout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={withLayout(Dashboard, ["FleetManager", "Dispatcher", "SafetyOfficer", "FinancialAnalyst"])} />
      <Route path="/fleet" element={withLayout(VehicleRegistry, ["FleetManager"])} />
      <Route path="/drivers" element={withLayout(Drivers, ["FleetManager", "SafetyOfficer"])} />
      <Route path="/trips" element={withLayout(TripDispatcher, ["FleetManager", "Dispatcher"])} />
      <Route path="/maintenance" element={withLayout(Maintenance, ["FleetManager"])} />
      <Route path="/fuel-expenses" element={withLayout(FuelExpenses, ["FleetManager", "FinancialAnalyst"])} />
      <Route path="/reports" element={withLayout(Reports, ["FleetManager", "FinancialAnalyst"])} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
