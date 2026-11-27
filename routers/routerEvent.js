var express = require("express");

var router = express.Router();

var {doFindEvent, doFindCities, doFindServices, doFindVendors} = require("../controllers/controllerEvent");


router.get("/events", doFindEvent);
router.get("/cities", doFindCities);
router.post("/services", doFindServices);
router.post("/vendors", doFindVendors);

module.exports = router;