require("dotenv").config();
const bcrypt = require("bcryptjs");
const { sequelize, User, Vehicle, Driver } = require("../models");

async function seed() {
  await sequelize.sync({ force: true }); // WARNING: drops & recreates all tables

  const password = await bcrypt.hash("password123", 10);

  await User.bulkCreate([
    { name: "Frank Fleet", email: "fleet@transitops.in", password, role: "FleetManager" },
    { name: "Raven K.", email: "dispatcher@transitops.in", password, role: "Dispatcher" },
    { name: "Sasha Safety", email: "safety@transitops.in", password, role: "SafetyOfficer" },
    { name: "Fiona Finance", email: "finance@transitops.in", password, role: "FinancialAnalyst" },
  ]);

  await Vehicle.bulkCreate([
    { regNumber: "UP-14-AB-1234", name: "Van-05", type: "Van", maxLoadCapacity: 500, odometer: 12000, acquisitionCost: 800000, region: "North", status: "Available" },
    { regNumber: "UP-14-CD-5678", name: "Truck-02", type: "Truck", maxLoadCapacity: 3000, odometer: 45000, acquisitionCost: 2500000, region: "North", status: "Available" },
    { regNumber: "UP-14-EF-9012", name: "Van-11", type: "Van", maxLoadCapacity: 600, odometer: 8000, acquisitionCost: 850000, region: "South", status: "In Shop" },
  ]);

  await Driver.bulkCreate([
    { name: "Alex Johnson", licenseNumber: "DL-1001", licenseCategory: "LMV", licenseExpiryDate: "2027-06-30", contactNumber: "9876543210", safetyScore: 92, status: "Available" },
    { name: "Priya Sharma", licenseNumber: "DL-1002", licenseCategory: "HMV", licenseExpiryDate: "2026-01-15", contactNumber: "9876500000", safetyScore: 88, status: "Available" },
    { name: "Sam Lee", licenseNumber: "DL-1003", licenseCategory: "LMV", licenseExpiryDate: "2024-05-01", contactNumber: "9876511111", safetyScore: 70, status: "Off Duty" },
  ]);

  console.log("Seed complete. Demo logins (password: password123):");
  console.log("  fleet@transitops.in       (FleetManager)");
  console.log("  dispatcher@transitops.in  (Dispatcher)");
  console.log("  safety@transitops.in      (SafetyOfficer)");
  console.log("  finance@transitops.in     (FinancialAnalyst)");

  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
