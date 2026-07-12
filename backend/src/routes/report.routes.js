const router = require("express").Router();
const reportController = require("../controllers/report.controller");
const authenticate = require("../middleware/auth.middleware");

router.use(authenticate);

router.get("/dashboard", reportController.dashboard);
router.get("/vehicles", reportController.vehicleReport);
router.get("/vehicles/export", reportController.exportVehicleReportCsv);

module.exports = router;
