var mongoose = require("mongoose");

let colDesign = {
    // Legacy event-type fields preserved for Event.tsx compatibility
    event: String,
    services: [String],

    // Full Eventra event listing fields
    title: {
        type: String,
        trim: true
    },
    description: {
        type: String,
        default: ""
    },
    category: {
        type: String,
        default: ""
    },
    date: {
        type: Date
    },
    location: {
        type: String,
        default: ""
    },
    city: {
        type: String,
        default: ""
    },
    image: {
        type: String,
        default: ""
    },
    price: {
        type: Number,
        default: 0
    },
    capacity: {
        type: Number,
        default: 100
    },
    registeredCount: {
        type: Number,
        default: 0
    },
    vendorEmail: {
        type: String,
        lowercase: true,
        trim: true,
        default: ""
    },
    vendorName: {
        type: String,
        default: ""
    },
    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending"
    },
    rejectionReason: {
        type: String,
        default: ""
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

let SchemaClass = mongoose.Schema;

let CollectionObj = new SchemaClass(colDesign, ver);
let EventColRef = mongoose.model("Event", CollectionObj, "events");

module.exports = EventColRef;
