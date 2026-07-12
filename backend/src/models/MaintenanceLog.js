const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const MaintenanceLog = sequelize.define("MaintenanceLog", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  description: { type: DataTypes.STRING, allowNull: false }, // e.g. Oil Change
  cost: { type: DataTypes.FLOAT, defaultValue: 0 },
  date: { type: DataTypes.DATEONLY, defaultValue: DataTypes.NOW },
  status: {
    type: DataTypes.ENUM("Open", "Closed"),
    defaultValue: "Open",
  },
});

module.exports = MaintenanceLog;
