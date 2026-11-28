var UserColRef = require("../models/ModelUsers");
var PendingOtpColRef = require("../models/ModelPendingOtp");
var VendorColRef = require("../models/ModelVendor");
const crypto = require("crypto");
var jwt = require("jsonwebtoken");
var { sendOtpEmail } = require("../config/mailer");
var { getJwtSecret } = require("../middleware/authMiddleware");

const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_OTP_ATTEMPTS = 5;

function hashOtp(otp) {
    return crypto
        .createHmac("sha256", getJwtSecret())
        .update(String(otp).trim())
        .digest("hex");
}

function safeCompareHex(hexA, hexB) {
    const bufA = Buffer.from(hexA, "hex");
    const bufB = Buffer.from(hexB, "hex");
    if (bufA.length !== bufB.length) {
        return false;
    }
    return crypto.timingSafeEqual(bufA, bufB);
}

function signAuthToken(user) {
    return jwt.sign(
        {
            id: user._id.toString(),
            emailid: user.emailid,
            utype: user.utype,
            name: user.name || "",
            isEmailVerified: user.isEmailVerified !== false
        },
        getJwtSecret(),
        { expiresIn: "24h" }
    );
}

async function doSignup(req, resp) {
    try {
        let utype = String(req.body.utype || "").toLowerCase().trim();
        let emailid = String(req.body.emailid || "").toLowerCase().trim();
        let password = String(req.body.pwd || "");
        let name = String(req.body.name || "").trim();

        if (!name || !utype || !emailid || !password) {
            return resp.status(400).json({
                status: false,
                msg: "Name, user type, email and password are required"
            });
        }

        if (utype !== "citizen" && utype !== "vendor") {
            return resp.status(400).json({
                status: false,
                msg: "Invalid user type selected. Choose Citizen or Vendor."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailid)) {
            return resp.status(400).json({
                status: false,
                msg: "Please enter a valid email address"
            });
        }

        if (password.length < 6) {
            return resp.status(400).json({
                status: false,
                msg: "Password must be at least 6 characters long"
            });
        }

        const existingUser = await UserColRef.findOne({ emailid });
        if (existingUser) {
            return resp.status(409).json({
                status: false,
                msg: "Email already registered"
            });
        }

        let hashedPassword = crypto.createHash("md5").update(password).digest("hex");
        const otp = crypto.randomInt(100000, 1000000).toString();
        const otpHash = hashOtp(otp);
        const now = new Date();
        const otpExpiresAt = new Date(now.getTime() + OTP_EXPIRY_MS);

        await PendingOtpColRef.findOneAndUpdate(
            { emailid },
            {
                emailid,
                name,
                utype,
                pwdHash: hashedPassword,
                otpHash,
                otpExpiresAt,
                attempts: 0,
                resendCount: 0,
                lastSentAt: now,
                used: false
            },
            { upsert: true, new: true }
        );

        await sendOtpEmail({
            to: emailid,
            name,
            otp,
            utype
        });

        return resp.status(200).json({
            status: true,
            requiresOtp: true,
            msg: "OTP sent to your email address. Please verify to complete registration.",
            emailid,
            utype,
            expiresInSeconds: OTP_EXPIRY_MS / 1000,
            resendCooldownSeconds: RESEND_COOLDOWN_MS / 1000
        });
    } catch (err) {
        console.error("Signup OTP error:", err.message);
        return resp.status(500).json({
            status: false,
            msg: err.message || "Unable to send verification OTP"
        });
    }
}

async function doResendOtp(req, resp) {
    try {
        const emailid = String(req.body.emailid || "").toLowerCase().trim();
        if (!emailid) {
            return resp.status(400).json({
                status: false,
                msg: "Email address is required"
            });
        }

        const existingUser = await UserColRef.findOne({ emailid });
        if (existingUser) {
            return resp.status(409).json({
                status: false,
                msg: "Email is already verified and registered. Please login."
            });
        }

        const pending = await PendingOtpColRef.findOne({ emailid });
        if (!pending) {
            return resp.status(404).json({
                status: false,
                msg: "No pending registration found for this email. Please sign up again."
            });
        }

        const elapsed = Date.now() - new Date(pending.lastSentAt).getTime();
        if (elapsed < RESEND_COOLDOWN_MS) {
            const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
            return resp.status(429).json({
                status: false,
                msg: `Please wait ${waitSeconds}s before requesting a new OTP.`,
                retryAfterSeconds: waitSeconds
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();
        const now = new Date();
        pending.otpHash = hashOtp(otp);
        pending.otpExpiresAt = new Date(now.getTime() + OTP_EXPIRY_MS);
        pending.attempts = 0;
        pending.used = false;
        pending.lastSentAt = now;
        pending.resendCount = (pending.resendCount || 0) + 1;
        await pending.save();

        await sendOtpEmail({
            to: emailid,
            name: pending.name,
            otp,
            utype: pending.utype
        });

        return resp.status(200).json({
            status: true,
            msg: "A new verification OTP has been sent to your email.",
            expiresInSeconds: OTP_EXPIRY_MS / 1000,
            resendCooldownSeconds: RESEND_COOLDOWN_MS / 1000
        });
    } catch (err) {
        console.error("Resend OTP error:", err.message);
        return resp.status(500).json({
            status: false,
            msg: err.message || "Unable to resend verification OTP"
        });
    }
}

async function doVerifyOtp(req, resp) {
    try {
        const emailid = String(req.body.emailid || "").toLowerCase().trim();
        const otp = String(req.body.otp || "").trim();

        if (!emailid || !/^\d{6}$/.test(otp)) {
            return resp.status(400).json({
                status: false,
                msg: "Please enter a valid 6-digit OTP"
            });
        }

        const existingUser = await UserColRef.findOne({ emailid });
        if (existingUser) {
            await PendingOtpColRef.deleteOne({ emailid });
            return resp.status(409).json({
                status: false,
                msg: "Account already verified. Please login."
            });
        }

        const pending = await PendingOtpColRef.findOne({ emailid });
        if (!pending || pending.used) {
            return resp.status(400).json({
                status: false,
                msg: "No active OTP request found. Please sign up or resend OTP."
            });
        }

        if (Date.now() > new Date(pending.otpExpiresAt).getTime()) {
            return resp.status(410).json({
                status: false,
                expired: true,
                msg: "OTP has expired. Please request a new OTP."
            });
        }

        if (pending.attempts >= MAX_OTP_ATTEMPTS) {
            return resp.status(429).json({
                status: false,
                msg: "Maximum verification attempts exceeded. Please request a new OTP."
            });
        }

        const submittedHash = hashOtp(otp);
        const isMatch = safeCompareHex(submittedHash, pending.otpHash);

        if (!isMatch) {
            pending.attempts += 1;
            await pending.save();
            const remaining = Math.max(0, MAX_OTP_ATTEMPTS - pending.attempts);
            return resp.status(400).json({
                status: false,
                msg: remaining > 0
                    ? `Invalid OTP. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
                    : "Invalid OTP. Maximum attempts reached. Please resend OTP."
            });
        }

        pending.used = true;
        await pending.save();

        const newUser = new UserColRef({
            utype: pending.utype,
            name: pending.name,
            emailid: pending.emailid,
            pwd: pending.pwdHash,
            isEmailVerified: true,
            isActive: true
        });

        const savedUser = await newUser.save();
        await PendingOtpColRef.deleteOne({ emailid });

        const token = signAuthToken(savedUser);

        return resp.status(201).json({
            status: true,
            msg: "Email verified successfully",
            token,
            user: {
                id: savedUser._id.toString(),
                name: savedUser.name,
                emailid: savedUser.emailid,
                utype: savedUser.utype,
                isEmailVerified: true,
                vendorStatus: savedUser.utype === "vendor" ? "NotRegistered" : null
            }
        });
    } catch (err) {
        if (err.code === 11000) {
            return resp.status(409).json({
                status: false,
                msg: "Email already registered"
            });
        }
        console.error("Verify OTP error:", err.message);
        return resp.status(500).json({
            status: false,
            msg: err.message
        });
    }
}

async function doLogin(req, resp) {
    try {
        let emailid = req.body.emailid;
        let password = req.body.pwd;

        if (!emailid || !password) {
            return resp.status(400).json({
                status: false,
                msg: "Email and password are required"
            });
        }

        let hashedPassword = crypto.createHash("md5").update(password).digest("hex");

        const result = await UserColRef.findOne({
            emailid: emailid.toLowerCase().trim(),
            pwd: hashedPassword
        });

        if (!result) {
            return resp.status(401).json({ status: false, msg: "Invalid email or password" });
        }

        if (result.isActive === false) {
            return resp.status(403).json({
                status: false,
                msg: "Your account has been deactivated. Please contact Eventra Admin."
            });
        }

        if (result.isEmailVerified === false) {
            return resp.status(403).json({
                status: false,
                msg: "Please verify your email address before logging in."
            });
        }

        let vendorStatus = null;
        let rejectionReason = "";
        if (result.utype === "vendor") {
            const vendorDoc = await VendorColRef.findOne({ emailid: result.emailid });
            if (!vendorDoc) {
                vendorStatus = "NotRegistered";
            } else {
                vendorStatus = vendorDoc.status || "Approved";
                rejectionReason = vendorDoc.rejectionReason || "";
            }
        }

        const token = signAuthToken(result);

        return resp.json({
            status: true,
            msg: "Login successfully",
            utype: result.utype,
            token,
            user: {
                id: result._id.toString(),
                name: result.name || "",
                emailid: result.emailid,
                utype: result.utype,
                isEmailVerified: result.isEmailVerified !== false,
                vendorStatus,
                rejectionReason
            }
        });
    } catch (err) {
        return resp.status(500).json({
            status: false,
            msg: err.message
        });
    }
}

async function doGetMe(req, resp) {
    try {
        let vendorStatus = null;
        let rejectionReason = "";
        if (req.user.utype === "vendor") {
            const vendorDoc = await VendorColRef.findOne({ emailid: req.user.emailid });
            if (!vendorDoc) {
                vendorStatus = "NotRegistered";
            } else {
                vendorStatus = vendorDoc.status || "Approved";
                rejectionReason = vendorDoc.rejectionReason || "";
            }
        }

        return resp.json({
            status: true,
            user: {
                ...req.user,
                vendorStatus,
                rejectionReason
            }
        });
    } catch (err) {
        return resp.status(500).json({
            status: false,
            msg: err.message
        });
    }
}

module.exports = { doSignup, doResendOtp, doVerifyOtp, doLogin, doGetMe };
