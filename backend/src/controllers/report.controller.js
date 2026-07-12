const { Parser } = require("json2csv");
const { Vehicle, Driver, Trip, MaintenanceLog, FuelLog, Expense } = require("../models");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/reports/dashboard -> KPIs for the Dashboard screen
exports.dashboard = asyncHandler(async (req, res) => {
  const { region, type } = req.query;
  const [vehicles, drivers, trips, maintenance] = await Promise.all([
    Vehicle.findAll(),
    Driver.findAll(),
    Trip.findAll(),
    MaintenanceLog.findAll(),
  ]);

  const filteredVehicles = vehicles.filter((vehicle) => {
    if (region && vehicle.region !== region) return false;
    if (type && vehicle.type !== type) return false;
    return true;
  });

  const filteredVehicleIds = filteredVehicles.map((v) => v.id);
  const filteredTrips = trips.filter((trip) => filteredVehicleIds.includes(trip.vehicleId));
  const filteredMaintenance = maintenance.filter((log) => filteredVehicleIds.includes(log.vehicleId));

  const activeVehicles = filteredVehicles.filter((v) => v.status !== "Retired").length;
  const availableVehicles = filteredVehicles.filter((v) => v.status === "Available").length;
  const inMaintenance = filteredVehicles.filter((v) => v.status === "In Shop").length;
  const activeTrips = filteredTrips.filter((t) => t.status === "Dispatched").length;
  const pendingTrips = filteredTrips.filter((t) => t.status === "Draft").length;
  const driversOnDuty = drivers.filter((d) => d.status === "On Trip").length;

  const fleetUtilization =
    filteredVehicles.length > 0
      ? Number((((filteredVehicles.length - availableVehicles - inMaintenance) / filteredVehicles.length) * 100).toFixed(1))
      : 0;

  const typeBreakdown = Object.entries(
    filteredVehicles.reduce((acc, vehicle) => {
      acc[vehicle.type] = (acc[vehicle.type] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, count]) => ({ name, count }));

  const statusBreakdown = Object.entries(
    filteredVehicles.reduce((acc, vehicle) => {
      acc[vehicle.status] = (acc[vehicle.status] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, count]) => ({ name, count }));

  const regionBreakdown = Object.entries(
    filteredVehicles.reduce((acc, vehicle) => {
      acc[vehicle.region] = (acc[vehicle.region] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, count]) => ({ name, count }));

  const completedTrips = filteredTrips.filter((t) => t.status === "Completed");
  const totalDistance = completedTrips.reduce((sum, trip) => sum + (trip.actualDistance || 0), 0);
  const totalFuel = completedTrips.reduce((sum, trip) => sum + (trip.fuelConsumed || 0), 0);
  const avgFuelEfficiency = totalFuel > 0 ? Number((totalDistance / totalFuel).toFixed(2)) : 0;
  const totalRevenue = completedTrips.reduce((sum, trip) => sum + (trip.revenue || 0), 0);
  const avgTripDistance = completedTrips.length > 0 ? Number((totalDistance / completedTrips.length).toFixed(1)) : 0;
  const maintenanceCost = filteredMaintenance.reduce((sum, log) => sum + (log.cost || 0), 0);

  const regions = [...new Set(vehicles.map((vehicle) => vehicle.region))].sort();
  const types = [...new Set(vehicles.map((vehicle) => vehicle.type))].sort();

  res.json({
    activeVehicles,
    availableVehicles,
    vehiclesInMaintenance: inMaintenance,
    activeTrips,
    pendingTrips,
    driversOnDuty,
    fleetUtilization,
    avgFuelEfficiency,
    totalRevenue: Number(totalRevenue.toFixed(2)),
    avgTripDistance,
    maintenanceCost: Number(maintenanceCost.toFixed(2)),
    breakdowns: {
      status: statusBreakdown,
      type: typeBreakdown,
      region: regionBreakdown,
    },
    filters: {
      regions,
      types,
    },
  });
});

// Helper: build per-vehicle financial + efficiency summary
async function buildVehicleReport() {
  const vehicles = await Vehicle.findAll();
  const trips = await Trip.findAll({ where: { status: "Completed" } });
  const maintenance = await MaintenanceLog.findAll();
  const fuelLogs = await FuelLog.findAll();
  const expenses = await Expense.findAll();

  return vehicles.map((v) => {
    const vTrips = trips.filter((t) => t.vehicleId === v.id);
    const vMaintenance = maintenance.filter((m) => m.vehicleId === v.id);
    const vFuel = fuelLogs.filter((f) => f.vehicleId === v.id);
    const vExpenses = expenses.filter((e) => e.vehicleId === v.id);

    const totalDistance = vTrips.reduce((sum, t) => sum + (t.actualDistance || 0), 0);
    const totalFuelUsed = vTrips.reduce((sum, t) => sum + (t.fuelConsumed || 0), 0);
    const totalFuelCost = vFuel.reduce((sum, f) => sum + f.cost, 0);
    const totalMaintenanceCost = vMaintenance.reduce((sum, m) => sum + m.cost, 0);
    const totalExpenseCost = vExpenses.reduce((sum, e) => sum + e.amount, 0);
    const totalRevenue = vTrips.reduce((sum, t) => sum + (t.revenue || 0), 0);

    const operationalCost = totalFuelCost + totalMaintenanceCost + totalExpenseCost;
    const fuelEfficiency = totalFuelUsed > 0 ? Number((totalDistance / totalFuelUsed).toFixed(2)) : 0;
    const roi =
      v.acquisitionCost > 0
        ? Number((((totalRevenue - (totalMaintenanceCost + totalFuelCost)) / v.acquisitionCost) * 100).toFixed(2))
        : 0;

    return {
      vehicleId: v.id,
      regNumber: v.regNumber,
      name: v.name,
      status: v.status,
      totalDistance,
      fuelEfficiency, // distance / fuel
      operationalCost: Number(operationalCost.toFixed(2)),
      totalRevenue,
      roiPercent: roi,
    };
  });
}

// GET /api/reports/vehicles -> analytics table
exports.vehicleReport = asyncHandler(async (req, res) => {
  const report = await buildVehicleReport();
  res.json(report);
});

// GET /api/reports/vehicles/export -> CSV download
exports.exportVehicleReportCsv = asyncHandler(async (req, res) => {
  const report = await buildVehicleReport();
  const parser = new Parser();
  const csv = parser.parse(report);

  res.header("Content-Type", "text/csv");
  res.attachment("transitops_vehicle_report.csv");
  res.send(csv);
});
