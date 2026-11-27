var express = require("express");

var {doSignup, doLogin} = require("../controllers/controllerUsers");

var router = express.Router();

router.post("/signup", doSignup);
router.post("/login", doLogin);

module.exports = router;