const mongoose = require("mongoose");

const ratingSchema = new mongoose.Schema(
    {
        citizenId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "Users"
        },
        vendorId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "Vendor"
        },
        stars: {
            type: Number,
            required: true,
            min: 1,
            max: 5
        },
        review: {
            type: String,
            default: "",
            maxlength: 500
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// One rating per citizen per vendor.
ratingSchema.index(
    { citizenId: 1, vendorId: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "Rating",
    ratingSchema,
    "ratings"
);