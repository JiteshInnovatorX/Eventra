var express = require("express");

var router = express.Router();

var {
    doFindEvent,
    doFindCities,
    doFindServices,
    doFindVendors,
    doGetFeaturedAndStats,
    doGetPublicEvents,
    doCreateEvent,
    doGetMyEvents
} = require("../controllers/controllerEvent");
var { verifyToken, requireRole, requireApprovedVendor } = require("../middleware/authMiddleware");

router.get("/events", doFindEvent);
router.get("/cities", doFindCities);
router.post("/services", doFindServices);
router.post("/vendors", doFindVendors);

router.get("/featured", doGetFeaturedAndStats);
router.get("/public", doGetPublicEvents);
router.post("/create", verifyToken, requireApprovedVendor, doCreateEvent);
router.get("/my-events", verifyToken, requireRole("vendor", "admin"), doGetMyEvents);

module.exports = router;
