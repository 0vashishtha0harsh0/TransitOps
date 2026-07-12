const { Op } = require("sequelize");
const { Vehicle } = require("../models");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/vehicles?type=&status=&region=
exports.getAll = asyncHandler(async (req, res) => {
  const { type, status, region } = req.query;
  const where = {};
  if (type) where.type = type;
  if (status) where.status = status;
  if (region) where.region = region;

  const vehicles = await Vehicle.findAll({ where, order: [["id", "ASC"]] });
  res.json(vehicles);
});

// GET /api/vehicles/dispatch-pool  -> only vehicles eligible for dispatch
exports.getDispatchPool = asyncHandler(async (req, res) => {
  const vehicles = await Vehicle.findAll({
    where: { status: "Available" },
    order: [["id", "ASC"]],
  });
  res.json(vehicles);
});

// GET /api/vehicles/:id
exports.getById = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findByPk(req.params.id);
  if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });
  res.json(vehicle);
});

// POST /api/vehicles
exports.create = asyncHandler(async (req, res) => {
  const { regNumber, name, type, maxLoadCapacity, odometer, acquisitionCost, region } = req.body;

  if (!regNumber || !name || !type || !maxLoadCapacity) {
    return res.status(400).json({ message: "regNumber, name, type, maxLoadCapacity are required" });
  }

  const existing = await Vehicle.findOne({ where: { regNumber } });
  if (existing) return res.status(409).json({ message: "Registration number must be unique" });

  const vehicle = await Vehicle.create({
    regNumber,
    name,
    type,
    maxLoadCapacity,
    odometer: odometer || 0,
    acquisitionCost: acquisitionCost || 0,
    region: region || "Unassigned",
  });

  res.status(201).json(vehicle);
});

// PUT /api/vehicles/:id
exports.update = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findByPk(req.params.id);
  if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

  if (req.body.regNumber && req.body.regNumber !== vehicle.regNumber) {
    const dup = await Vehicle.findOne({ where: { regNumber: req.body.regNumber } });
    if (dup) return res.status(409).json({ message: "Registration number must be unique" });
  }

  await vehicle.update(req.body);
  res.json(vehicle);
});

// DELETE /api/vehicles/:id  -> soft delete via Retired status
exports.remove = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findByPk(req.params.id);
  if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

  if (vehicle.status === "On Trip") {
    return res.status(400).json({ message: "Cannot retire a vehicle that is currently on a trip" });
  }

  await vehicle.update({ status: "Retired" });
  res.json({ message: "Vehicle retired", vehicle });
});
