var express = require("express");

var router = express.Router();

var { doSave, doFind, doUpdate, doReadPic } = require("../controllers/controllerCitizen");
var { verifyToken, requireRole } = require("../middleware/authMiddleware");

router.post("/save", verifyToken, requireRole("citizen", "admin"), doSave);
router.post("/find", verifyToken, requireRole("citizen", "admin"), doFind);
router.post("/update", verifyToken, requireRole("citizen", "admin"), doUpdate);
router.post("/ai-read-pic", verifyToken, requireRole("citizen", "admin"), doReadPic);

module.exports = router;
