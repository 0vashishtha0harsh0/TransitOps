import api from "./axios";

export const getFuelLogs = () => api.get("/fuel-logs");
export const createFuelLog = (data) => api.post("/fuel-logs", data);

export const getExpenses = () => api.get("/expenses");
export const createExpense = (data) => api.post("/expenses", data);
