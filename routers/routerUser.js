var express = require("express");

var {doLogin,doSignup, doUnregister, showall, doFind, doUpdate} = require("../controllers/controllerUser");

let app = express.Router();

app.post("/doUnregister",doUnregister)

app.get("/login",doLogin);
app.post("/signup",doSignup);
app.post("/showall",showall);
app.post("/finduser",doFind);
app.post("/update", doUpdate);

module.exports = app;


