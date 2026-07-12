import api from "./axios";

export const getMaintenanceLogs = () => api.get("/maintenance");
export const createMaintenanceLog = (data) => api.post("/maintenance", data);
export const closeMaintenanceLog = (id) => api.patch(`/maintenance/${id}/close`);
