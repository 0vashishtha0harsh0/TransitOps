const router = require("express").Router();
const vehicleController = require("../controllers/vehicle.controller");
const authenticate = require("../middleware/auth.middleware");
const allow = require("../middleware/rbac.middleware");

router.use(authenticate);

// All authenticated roles can view vehicles
router.get("/", vehicleController.getAll);
router.get("/dispatch-pool", vehicleController.getDispatchPool);
router.get("/:id", vehicleController.getById);

// Only Fleet Manager manages the vehicle registry
router.post("/", allow("FleetManager"), vehicleController.create);
router.put("/:id", allow("FleetManager"), vehicleController.update);
router.delete("/:id", allow("FleetManager"), vehicleController.remove);

module.exports = router;
