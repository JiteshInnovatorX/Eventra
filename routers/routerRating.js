const express = require("express");
const router = express.Router();

const {
    verifyToken,
    requireRole,
    requireApprovedVendor
} = require("../middleware/authMiddleware");

const {
    submitRating,
    getVendorRating,
    getMyRating,
    getMyVendorStats
} = require("../controllers/controllerRating");

// Public vendor rating summary.
router.get("/vendor/:vendorId", getVendorRating);

// Citizen-only rating operations.
router.get(
    "/mine/:vendorId",
    verifyToken,
    requireRole("citizen"),
    getMyRating
);

router.post(
    "/vendor/:vendorId",
    verifyToken,
    requireRole("citizen"),
    submitRating
);

// Approved vendor's own statistics.
router.get(
    "/my-stats",
    verifyToken,
    requireRole("vendor"),
    requireApprovedVendor,
    getMyVendorStats
);

module.exports = router;