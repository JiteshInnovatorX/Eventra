const mongoose = require("mongoose");

const favouriteSchema = new mongoose.Schema(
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
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// A citizen can favourite a vendor only once.
favouriteSchema.index(
    { citizenId: 1, vendorId: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "Favourite",
    favouriteSchema,
    "favourites"
);