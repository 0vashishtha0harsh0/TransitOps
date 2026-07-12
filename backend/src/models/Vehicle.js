const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Vehicle = sequelize.define("Vehicle", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  regNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
  name: { type: DataTypes.STRING, allowNull: false }, // model/name
  type: { type: DataTypes.STRING, allowNull: false }, // Truck, Van, etc.
  maxLoadCapacity: { type: DataTypes.FLOAT, allowNull: false }, // kg
  odometer: { type: DataTypes.FLOAT, defaultValue: 0 },
  acquisitionCost: { type: DataTypes.FLOAT, defaultValue: 0 },
  region: { type: DataTypes.STRING, defaultValue: "Unassigned" },
  status: {
    type: DataTypes.ENUM("Available", "On Trip", "In Shop", "Retired"),
    defaultValue: "Available",
  },
});

module.exports = Vehicle;
