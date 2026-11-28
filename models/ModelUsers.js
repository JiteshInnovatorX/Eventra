var mongoose = require("mongoose");

let colDesign = {
    utype: {
        type: String,
        required: true,
        enum: ["citizen", "vendor", "admin"]
    },

    name: {
        type: String,
        trim: true,
        default: ""
    },

    emailid: {
        type: String,
        required: true,
        index: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    pwd: {
        type: String,
        required: true
    },

    isEmailVerified: {
        type: Boolean,
        default: false
    },

    isActive: {
        type: Boolean,
        default: true
    },

    dos: {
        type: Date,
        default: Date.now
    },

    picurl: {
        type: String,
        default: "nopic.jpg"
    }
};

let ver = {
    versionKey: false
};

let collectionObj = new mongoose.Schema(colDesign, ver);

let UserColRef = mongoose.model("Users", collectionObj, "users");

module.exports = UserColRef;
