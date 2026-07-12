const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Trip = sequelize.define("Trip", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  source: { type: DataTypes.STRING, allowNull: false },
  destination: { type: DataTypes.STRING, allowNull: false },
  cargoWeight: { type: DataTypes.FLOAT, allowNull: false },
  plannedDistance: { type: DataTypes.FLOAT, allowNull: false },
  actualDistance: { type: DataTypes.FLOAT, allowNull: true },
  fuelConsumed: { type: DataTypes.FLOAT, allowNull: true },
  revenue: { type: DataTypes.FLOAT, defaultValue: 0 },
  status: {
    type: DataTypes.ENUM("Draft", "Dispatched", "Completed", "Cancelled"),
    defaultValue: "Draft",
  },
});

module.exports = Trip;
