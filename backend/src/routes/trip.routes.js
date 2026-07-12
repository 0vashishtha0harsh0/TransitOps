const router = require("express").Router();
const tripController = require("../controllers/trip.controller");
const authenticate = require("../middleware/auth.middleware");
const allow = require("../middleware/rbac.middleware");

router.use(authenticate);

router.get("/", tripController.getAll);
router.get("/:id", tripController.getById);

// Dispatcher (and Fleet Manager) create/manage trip lifecycle
router.post("/", allow("Dispatcher", "FleetManager"), tripController.create);
router.patch("/:id/dispatch", allow("Dispatcher", "FleetManager"), tripController.dispatch);
router.patch("/:id/complete", allow("Dispatcher", "FleetManager"), tripController.complete);
router.patch("/:id/cancel", allow("Dispatcher", "FleetManager"), tripController.cancel);

module.exports = router;
