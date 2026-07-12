import api from "./axios";

export const getDashboardKpis = () => api.get("/reports/dashboard");
export const getVehicleReport = () => api.get("/reports/vehicles");
export const exportVehicleReportCsv = () =>
  api.get("/reports/vehicles/export", { responseType: "blob" });
