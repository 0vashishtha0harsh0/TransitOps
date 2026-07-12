const { MaintenanceLog, Vehicle, sequelize } = require("../models");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/maintenance
exports.getAll = asyncHandler(async (req, res) => {
  const logs = await MaintenanceLog.findAll({
    include: [{ model: Vehicle }],
    order: [["id", "DESC"]],
  });
  res.json(logs);
});

// POST /api/maintenance -> creates Open record, vehicle -> In Shop
exports.create = asyncHandler(async (req, res) => {
  const { vehicleId, description, cost, date } = req.body;

  if (!vehicleId || !description) {
    return res.status(400).json({ message: "vehicleId and description are required" });
  }

  const vehicle = await Vehicle.findByPk(vehicleId);
  if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

  if (vehicle.status === "On Trip") {
    return res.status(400).json({ message: "Cannot start maintenance while vehicle is on a trip" });
  }

  let log;
  await sequelize.transaction(async (t) => {
    log = await MaintenanceLog.create(
      { vehicleId, description, cost: cost || 0, date: date || new Date(), status: "Open" },
      { transaction: t }
    );
    await vehicle.update({ status: "In Shop" }, { transaction: t });
  });

  res.status(201).json(log);
});

// PATCH /api/maintenance/:id/close -> vehicle -> Available (unless Retired)
exports.close = asyncHandler(async (req, res) => {
  const log = await MaintenanceLog.findByPk(req.params.id, { include: [{ model: Vehicle }] });
  if (!log) return res.status(404).json({ message: "Maintenance log not found" });

  if (log.status === "Closed") {
    return res.status(400).json({ message: "Maintenance record already closed" });
  }

  await sequelize.transaction(async (t) => {
    await log.update({ status: "Closed" }, { transaction: t });
    if (log.Vehicle.status !== "Retired") {
      await log.Vehicle.update({ status: "Available" }, { transaction: t });
    }
  });

  res.json({ message: "Maintenance closed", log });
});
