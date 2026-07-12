import api from "./axios";

export const getDrivers = (params) => api.get("/drivers", { params });
export const getDispatchPoolDrivers = () => api.get("/drivers/dispatch-pool");
export const getDriver = (id) => api.get(`/drivers/${id}`);
export const createDriver = (data) => api.post("/drivers", data);
export const updateDriver = (id, data) => api.put(`/drivers/${id}`, data);
export const suspendDriver = (id) => api.delete(`/drivers/${id}`);
