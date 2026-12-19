const jwt = require("jsonwebtoken");
const UserColRef = require("../models/ModelUsers");
const VendorColRef = require("../models/ModelVendor");

function getJwtSecret() {
    if (!process.env.sec_key) {
        throw new Error("JWT secret (sec_key) is not configured in environment variables");
    }
    return process.env.sec_key;
}

async function verifyToken(req, resp, next) {
    try {
        const authHeader = req.headers.authorization || "";
        if (!authHeader.startsWith("Bearer ")) {
            return resp.status(401).json({
                status: false,
                msg: "Authentication token required"
            });
        }

        const token = authHeader.slice(7).trim();
        const decoded = jwt.verify(token, getJwtSecret());

        const user = await UserColRef.findOne({ emailid: decoded.emailid.toLowerCase().trim() });
        if (!user) {
            return resp.status(401).json({
                status: false,
                msg: "User account not found"
            });
        }

        if (user.isActive === false) {
            return resp.status(403).json({
                status: false,
                msg: "Account has been deactivated. Contact support."
            });
        }

        req.user = {
            id: user._id.toString(),
            emailid: user.emailid,
            utype: user.utype,
            name: user.name || "",
            isEmailVerified: Boolean(user.isEmailVerified),
            isActive: user.isActive !== false
        };

        next();
    } catch (err) {
        return resp.status(401).json({
            status: false,
            msg: "Invalid or expired authentication token"
        });
    }
}

function requireRole(...allowedRoles) {
    return function (req, resp, next) {
        if (!req.user) {
            return resp.status(401).json({
                status: false,
                msg: "Authentication required"
            });
        }

        console.log("Authenticated email:", req.user.emailid);
        console.log("Authenticated role:", req.user.utype);

        if (!allowedRoles.includes(req.user.utype)) {
            return resp.status(403).json({
                status: false,
                msg: "Access denied for your account role"
            });
        }

        next();
    };
}

async function requireApprovedVendor(req, resp, next) {
    try {
        if (!req.user) {
            return resp.status(401).json({
                status: false,
                msg: "Authentication required"
            });
        }

        if (req.user.utype === "admin") {
            return next();
        }

        if (req.user.utype !== "vendor") {
            return resp.status(403).json({
                status: false,
                msg: "Vendor account required"
            });
        }

        const vendor = await VendorColRef.findOne({ emailid: req.user.emailid });
        if (!vendor) {
            return resp.status(403).json({
                status: false,
                msg: "Please complete vendor business registration first"
            });
        }

        if (vendor.status !== "Approved") {
            return resp.status(403).json({
                status: false,
                msg: `Vendor application is currently ${vendor.status}. Admin approval is required.`
            });
        }

        if (vendor.isActive === false) {
            return resp.status(403).json({
                status: false,
                msg: "Vendor account is currently deactivated"
            });
        }

        req.vendor = vendor;
        next();
    } catch (err) {
        return resp.status(500).json({
            status: false,
            msg: err.message
        });
    }
}

module.exports = { verifyToken, requireRole, requireApprovedVendor, getJwtSecret };
