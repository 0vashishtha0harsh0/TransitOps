import api from "./axios";

export const getVehicles = (params) => api.get("/vehicles", { params });
export const getDispatchPoolVehicles = () => api.get("/vehicles/dispatch-pool");
export const getVehicle = (id) => api.get(`/vehicles/${id}`);
export const createVehicle = (data) => api.post("/vehicles", data);
export const updateVehicle = (id, data) => api.put(`/vehicles/${id}`, data);
export const retireVehicle = (id) => api.delete(`/vehicles/${id}`);
