var express = require("express");

var router = express.Router();

var {doSave,doFind,doUpdate, doReadPic} = require("../controllers/controllerCitizen");


router.post("/save", doSave);
router.post("/find", doFind);

router.post("/update", doUpdate);
router.post("/ai-read-pic", doReadPic);

module.exports = router;