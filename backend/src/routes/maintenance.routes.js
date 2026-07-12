const router = require("express").Router();
const maintenanceController = require("../controllers/maintenance.controller");
const authenticate = require("../middleware/auth.middleware");
const allow = require("../middleware/rbac.middleware");

router.use(authenticate);

router.get("/", maintenanceController.getAll);
router.post("/", allow("FleetManager"), maintenanceController.create);
router.patch("/:id/close", allow("FleetManager"), maintenanceController.close);

module.exports = router;
