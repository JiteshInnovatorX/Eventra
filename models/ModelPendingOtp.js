var mongoose = require("mongoose");

let pendingOtpSchema = new mongoose.Schema(
    {
        emailid: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        utype: {
            type: String,
            required: true,
            enum: ["citizen", "vendor"]
        },
        pwdHash: {
            type: String,
            required: true
        },
        otpHash: {
            type: String,
            required: true
        },
        otpExpiresAt: {
            type: Date,
            required: true
        },
        attempts: {
            type: Number,
            default: 0
        },
        resendCount: {
            type: Number,
            default: 0
        },
        lastSentAt: {
            type: Date,
            default: Date.now
        },
        used: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

let PendingOtpColRef = mongoose.model("PendingOtp", pendingOtpSchema, "pending_otps");

module.exports = PendingOtpColRef;
