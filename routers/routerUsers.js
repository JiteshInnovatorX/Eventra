var express = require("express");

var { doSignup, doResendOtp, doVerifyOtp, doLogin, doGetMe } = require("../controllers/controllerUsers");
var { verifyToken } = require("../middleware/authMiddleware");

var router = express.Router();

router.post("/signup", doSignup);
router.post("/resend-otp", doResendOtp);
router.post("/verify-otp", doVerifyOtp);
router.post("/login", doLogin);
router.get("/me", verifyToken, doGetMe);

module.exports = router;
