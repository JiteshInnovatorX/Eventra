const express = require("express");
const router = express.Router();

const {
    getOverview,
    getCitizens,
    toggleCitizenStatus,
    getVendors,
    approveVendor,
    rejectVendor,
    toggleVendorStatus,
    getEvents,
    approveEvent,
    rejectEvent,
    deleteEvent,
    getPayments,
    getAnalytics
} = require("../controllers/controllerAdmin");
const { doCreateEvent } = require("../controllers/controllerEvent");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

router.use(verifyToken, requireRole("admin"));

router.get("/overview", getOverview);

router.get("/citizens", getCitizens);
router.patch("/citizens/:id/status", toggleCitizenStatus);

router.get("/vendors", getVendors);
router.patch("/vendors/:id/approve", approveVendor);
router.patch("/vendors/:id/reject", rejectVendor);
router.patch("/vendors/:id/status", toggleVendorStatus);

router.get("/events", getEvents);
router.post("/events", doCreateEvent);
router.patch("/events/:id/approve", approveEvent);
router.patch("/events/:id/reject", rejectEvent);
router.delete("/events/:id", deleteEvent);

router.get("/payments", getPayments);
router.get("/analytics", getAnalytics);

module.exports = router;
