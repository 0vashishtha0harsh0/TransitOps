const router = require("express").Router();
const fuelController = require("../controllers/fuel.controller");
const authenticate = require("../middleware/auth.middleware");
const allow = require("../middleware/rbac.middleware");

router.use(authenticate);

router.get("/fuel-logs", fuelController.getFuelLogs);
router.post("/fuel-logs", allow("FinancialAnalyst", "FleetManager"), fuelController.createFuelLog);

router.get("/expenses", fuelController.getExpenses);
router.post("/expenses", allow("FinancialAnalyst", "FleetManager"), fuelController.createExpense);

module.exports = router;
