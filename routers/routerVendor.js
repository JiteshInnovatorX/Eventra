var express = require("express");

var router = express.Router();

var { doSignup, doFind, doUpdate } = require("../controllers/controllerVendor");
var { verifyToken, requireRole } = require("../middleware/authMiddleware");

router.post("/signup", verifyToken, requireRole("vendor", "admin"), doSignup);
router.post("/find", verifyToken, requireRole("vendor", "admin"), doFind);
router.post("/update", verifyToken, requireRole("vendor", "admin"), doUpdate);

module.exports = router;
