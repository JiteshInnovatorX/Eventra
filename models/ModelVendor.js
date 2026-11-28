var mongoose = require("mongoose");

let colDesign = {
    emailid: {
        type: String,
        required: true,
        index: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    name: String,
    contact: String,
    business: String,
    area: String,
    address: String,
    city: String,
    estd: String,
    description: {
        type: String,
        default: ""
    },
    selectedCategories: [String],
    website: String,
    insta: String,
    shoppicurl: String,
    certpicurl: String,

    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending"
    },
    rejectionReason: {
        type: String,
        default: ""
    },
    isActive: {
        type: Boolean,
        default: true
    },
    reviewedBy: {
        type: String,
        default: ""
    },
    reviewedAt: {
        type: Date,
        default: null
    }
};

var ver = {
    versionKey: false,
    timestamps: true
};

let ScheemaClass = mongoose.Schema;

let collectionObj = new ScheemaClass(colDesign, ver);

let VendorColRef = mongoose.model(
    "Vendor",
    collectionObj,
    "vendors"
);

module.exports = VendorColRef;
