const { Driver } = require("../models");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/drivers?status=
exports.getAll = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const where = {};
  if (status) where.status = status;

  const drivers = await Driver.findAll({ where, order: [["id", "ASC"]] });
  res.json(drivers);
});

// GET /api/drivers/dispatch-pool -> eligible drivers only
exports.getDispatchPool = asyncHandler(async (req, res) => {
  const drivers = await Driver.findAll({
    where: { status: "Available" },
    order: [["id", "ASC"]],
  });

  const today = new Date().toISOString().slice(0, 10);
  const eligible = drivers.filter((d) => d.licenseExpiryDate >= today);
  res.json(eligible);
});

// GET /api/drivers/:id
exports.getById = asyncHandler(async (req, res) => {
  const driver = await Driver.findByPk(req.params.id);
  if (!driver) return res.status(404).json({ message: "Driver not found" });
  res.json(driver);
});

// POST /api/drivers
exports.create = asyncHandler(async (req, res) => {
  const { name, licenseNumber, licenseCategory, licenseExpiryDate, contactNumber, safetyScore } = req.body;

  if (!name || !licenseNumber || !licenseCategory || !licenseExpiryDate || !contactNumber) {
    return res.status(400).json({ message: "Missing required driver fields" });
  }

  const existing = await Driver.findOne({ where: { licenseNumber } });
  if (existing) return res.status(409).json({ message: "License number must be unique" });

  const driver = await Driver.create({
    name,
    licenseNumber,
    licenseCategory,
    licenseExpiryDate,
    contactNumber,
    safetyScore: safetyScore ?? 100,
  });

  res.status(201).json(driver);
});

// PUT /api/drivers/:id
exports.update = asyncHandler(async (req, res) => {
  const driver = await Driver.findByPk(req.params.id);
  if (!driver) return res.status(404).json({ message: "Driver not found" });

  await driver.update(req.body);
  res.json(driver);
});

// DELETE /api/drivers/:id -> soft delete via Suspended status
exports.remove = asyncHandler(async (req, res) => {
  const driver = await Driver.findByPk(req.params.id);
  if (!driver) return res.status(404).json({ message: "Driver not found" });

  if (driver.status === "On Trip") {
    return res.status(400).json({ message: "Cannot suspend a driver currently on a trip" });
  }

  await driver.update({ status: "Suspended" });
  res.json({ message: "Driver suspended", driver });
});
