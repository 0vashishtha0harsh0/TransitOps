const router = require("express").Router();
const driverController = require("../controllers/driver.controller");
const authenticate = require("../middleware/auth.middleware");
const allow = require("../middleware/rbac.middleware");

router.use(authenticate);

router.get("/", driverController.getAll);
router.get("/dispatch-pool", driverController.getDispatchPool);
router.get("/:id", driverController.getById);

// Safety Officer manages driver compliance; Fleet Manager can also manage
router.post("/", allow("SafetyOfficer", "FleetManager"), driverController.create);
router.put("/:id", allow("SafetyOfficer", "FleetManager"), driverController.update);
router.delete("/:id", allow("SafetyOfficer", "FleetManager"), driverController.remove);

module.exports = router;
