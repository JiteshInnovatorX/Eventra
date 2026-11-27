var express = require("express");

var {send} = require("../controllers/controllerPayment");

let app = express.Router();

app.get("/send", send);

module.exports = app;