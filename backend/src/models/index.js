const sequelize = require("../config/db");
const User = require("./User");
const Vehicle = require("./Vehicle");
const Driver = require("./Driver");
const Trip = require("./Trip");
const MaintenanceLog = require("./MaintenanceLog");
const FuelLog = require("./FuelLog");
const Expense = require("./Expense");

// Vehicle <-> Trip
Vehicle.hasMany(Trip, { foreignKey: "vehicleId" });
Trip.belongsTo(Vehicle, { foreignKey: "vehicleId" });

// Driver <-> Trip
Driver.hasMany(Trip, { foreignKey: "driverId" });
Trip.belongsTo(Driver, { foreignKey: "driverId" });

// Vehicle <-> MaintenanceLog
Vehicle.hasMany(MaintenanceLog, { foreignKey: "vehicleId" });
MaintenanceLog.belongsTo(Vehicle, { foreignKey: "vehicleId" });

// Vehicle <-> FuelLog
Vehicle.hasMany(FuelLog, { foreignKey: "vehicleId" });
FuelLog.belongsTo(Vehicle, { foreignKey: "vehicleId" });

// Vehicle <-> Expense
Vehicle.hasMany(Expense, { foreignKey: "vehicleId" });
Expense.belongsTo(Vehicle, { foreignKey: "vehicleId" });

module.exports = {
  sequelize,
  User,
  Vehicle,
  Driver,
  Trip,
  MaintenanceLog,
  FuelLog,
  Expense,
};
