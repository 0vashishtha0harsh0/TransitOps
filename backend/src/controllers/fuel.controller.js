const { FuelLog, Expense, Vehicle } = require("../models");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/fuel-logs
exports.getFuelLogs = asyncHandler(async (req, res) => {
  const logs = await FuelLog.findAll({ include: [{ model: Vehicle }], order: [["id", "DESC"]] });
  res.json(logs);
});

// POST /api/fuel-logs
exports.createFuelLog = asyncHandler(async (req, res) => {
  const { vehicleId, liters, cost, date } = req.body;
  if (!vehicleId || !liters || !cost) {
    return res.status(400).json({ message: "vehicleId, liters, cost are required" });
  }

  const vehicle = await Vehicle.findByPk(vehicleId);
  if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

  const log = await FuelLog.create({ vehicleId, liters, cost, date: date || new Date() });
  res.status(201).json(log);
});

// GET /api/expenses
exports.getExpenses = asyncHandler(async (req, res) => {
  const expenses = await Expense.findAll({ include: [{ model: Vehicle }], order: [["id", "DESC"]] });
  res.json(expenses);
});

// POST /api/expenses
exports.createExpense = asyncHandler(async (req, res) => {
  const { vehicleId, type, amount, date, notes } = req.body;
  if (!vehicleId || !type || !amount) {
    return res.status(400).json({ message: "vehicleId, type, amount are required" });
  }

  const vehicle = await Vehicle.findByPk(vehicleId);
  if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

  const expense = await Expense.create({ vehicleId, type, amount, date: date || new Date(), notes });
  res.status(201).json(expense);
});
