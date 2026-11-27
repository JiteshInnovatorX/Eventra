var express = require("express");

var router = express.Router();

var { doSignup, doFind, doUpdate} = require("../controllers/controllerVendor");


router.post("/signup", doSignup);
router.post("/find", doFind);
router.post("/update", doUpdate);


module.exports = router;