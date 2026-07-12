const { Trip, Vehicle, Driver, sequelize } = require("../models");
const asyncHandler = require("../utils/asyncHandler");

const include = [{ model: Vehicle }, { model: Driver }];

// GET /api/trips?status=
exports.getAll = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const where = {};
  if (status) where.status = status;

  const trips = await Trip.findAll({ where, include, order: [["id", "DESC"]] });
  res.json(trips);
});

// GET /api/trips/:id
exports.getById = asyncHandler(async (req, res) => {
  const trip = await Trip.findByPk(req.params.id, { include });
  if (!trip) return res.status(404).json({ message: "Trip not found" });
  res.json(trip);
});

// POST /api/trips  -> creates a Draft trip after validating rules
exports.create = asyncHandler(async (req, res) => {
  const { source, destination, vehicleId, driverId, cargoWeight, plannedDistance, revenue } = req.body;

  if (!source || !destination || !vehicleId || !driverId || !cargoWeight || !plannedDistance) {
    return res.status(400).json({ message: "Missing required trip fields" });
  }

  const vehicle = await Vehicle.findByPk(vehicleId);
  const driver = await Driver.findByPk(driverId);

  if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });
  if (!driver) return res.status(404).json({ message: "Driver not found" });

  // Rule: Retired / In Shop / On Trip vehicles cannot be dispatched
  if (vehicle.status !== "Available") {
    return res.status(400).json({ message: `Vehicle is not available (status: ${vehicle.status})` });
  }

  // Rule: Suspended / expired-license drivers cannot be assigned
  const today = new Date().toISOString().slice(0, 10);
  if (driver.status !== "Available") {
    return res.status(400).json({ message: `Driver is not available (status: ${driver.status})` });
  }
  if (driver.licenseExpiryDate < today) {
    return res.status(400).json({ message: "Driver's license has expired" });
  }

  // Rule: cargo weight must not exceed vehicle max load capacity
  if (cargoWeight > vehicle.maxLoadCapacity) {
    return res.status(400).json({
      message: `Cargo weight (${cargoWeight}kg) exceeds vehicle max load capacity (${vehicle.maxLoadCapacity}kg)`,
    });
  }

  const trip = await Trip.create({
    source,
    destination,
    vehicleId,
    driverId,
    cargoWeight,
    plannedDistance,
    revenue: revenue || 0,
    status: "Draft",
  });

  res.status(201).json(trip);
});

// PATCH /api/trips/:id/dispatch -> Draft -> Dispatched, vehicle+driver -> On Trip
exports.dispatch = asyncHandler(async (req, res) => {
  const trip = await Trip.findByPk(req.params.id, { include });
  if (!trip) return res.status(404).json({ message: "Trip not found" });

  if (trip.status !== "Draft") {
    return res.status(400).json({ message: `Only Draft trips can be dispatched (current: ${trip.status})` });
  }
  if (trip.Vehicle.status !== "Available") {
    return res.status(400).json({ message: "Vehicle is no longer available" });
  }
  if (trip.Driver.status !== "Available") {
    return res.status(400).json({ message: "Driver is no longer available" });
  }

  await sequelize.transaction(async (t) => {
    await trip.update({ status: "Dispatched" }, { transaction: t });
    await trip.Vehicle.update({ status: "On Trip" }, { transaction: t });
    await trip.Driver.update({ status: "On Trip" }, { transaction: t });
  });

  res.json({ message: "Trip dispatched", trip });
});

// PATCH /api/trips/:id/complete -> Dispatched -> Completed, vehicle+driver -> Available
exports.complete = asyncHandler(async (req, res) => {
  const { finalOdometer, fuelConsumed } = req.body;
  const trip = await Trip.findByPk(req.params.id, { include });
  if (!trip) return res.status(404).json({ message: "Trip not found" });

  if (trip.status !== "Dispatched") {
    return res.status(400).json({ message: `Only Dispatched trips can be completed (current: ${trip.status})` });
  }

  const actualDistance =
    finalOdometer != null ? Math.max(0, finalOdometer - trip.Vehicle.odometer) : trip.plannedDistance;

  await sequelize.transaction(async (t) => {
    await trip.update(
      { status: "Completed", actualDistance, fuelConsumed: fuelConsumed || 0 },
      { transaction: t }
    );
    await trip.Vehicle.update(
      { status: "Available", odometer: finalOdometer != null ? finalOdometer : trip.Vehicle.odometer + trip.plannedDistance },
      { transaction: t }
    );
    await trip.Driver.update({ status: "Available" }, { transaction: t });
  });

  res.json({ message: "Trip completed", trip });
});

// PATCH /api/trips/:id/cancel -> Dispatched -> Cancelled, vehicle+driver -> Available
exports.cancel = asyncHandler(async (req, res) => {
  const trip = await Trip.findByPk(req.params.id, { include });
  if (!trip) return res.status(404).json({ message: "Trip not found" });

  if (!["Draft", "Dispatched"].includes(trip.status)) {
    return res.status(400).json({ message: `Cannot cancel a trip with status ${trip.status}` });
  }

  const wasDispatched = trip.status === "Dispatched";

  await sequelize.transaction(async (t) => {
    await trip.update({ status: "Cancelled" }, { transaction: t });
    if (wasDispatched) {
      await trip.Vehicle.update({ status: "Available" }, { transaction: t });
      await trip.Driver.update({ status: "Available" }, { transaction: t });
    }
  });

  res.json({ message: "Trip cancelled", trip });
});
