
const mongoose = require("mongoose");
const Rating = require("../models/ModelRating");
const Vendor = require("../models/ModelVendor");
const Favourite = require("../models/ModelFavourite");

async function submitRating(req, res) {
    try {
        const { vendorId } = req.params;
        const stars = Number(req.body.stars);

        // Validate rating
        if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
            return res.status(400).json({
                status: false,
                msg: "Rating must be between 1 and 5 stars"
            });
        }

        // Validate vendor ID
        if (!mongoose.Types.ObjectId.isValid(vendorId)) {
            return res.status(400).json({
                status: false,
                msg: "Invalid vendor ID"
            });
        }

        // Diagnostic logs
        console.log("Rating DB:", Vendor.db.name);
        console.log("Vendor collection:", Vendor.collection.name);
        console.log("Requested vendor ID:", vendorId);

        // First find vendor using ID only
        const vendor = await Vendor.findById(vendorId);

        console.log("Vendor found:", vendor);

        if (!vendor) {
            return res.status(404).json({
                status: false,
                msg: "Vendor ID does not exist in Vendor collection"
            });
        }

        console.log("Vendor status:", vendor.status);
        console.log("Vendor active:", vendor.isActive);

        // Check vendor approval
        if (
            vendor.status !== "Approved" ||
            vendor.isActive === false
        ) {
            return res.status(403).json({
                status: false,
                msg: "Vendor is not approved or is inactive",
                vendorStatus: vendor.status,
                isActive: vendor.isActive
            });
        }

        // Save or update citizen rating
        const rating = await Rating.findOneAndUpdate(
            {
                citizenId: req.user.id,
                vendorId: vendor._id
            },
            {
                $set: { stars },
                $setOnInsert: {
                    citizenId: req.user.id,
                    vendorId: vendor._id
                }
            },
            {
                upsert: true,
                new: true,
                runValidators: true
            }
        );

        return res.json({
            status: true,
            msg: "Rating saved successfully",
            rating
        });

    } catch (err) {
        console.error("Rating error:", err);

        return res.status(500).json({
            status: false,
            msg: err.message
        });
    }
}


// Get vendor average rating
async function getVendorRating(req, res) {
    try {
        const { vendorId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(vendorId)) {
            return res.status(400).json({
                status: false,
                msg: "Invalid vendor ID"
            });
        }

        const result = await Rating.aggregate([
            {
                $match: {
                    vendorId: new mongoose.Types.ObjectId(vendorId)
                }
            },
            {
                $group: {
                    _id: "$vendorId",
                    averageRating: { $avg: "$stars" },
                    totalRatings: { $sum: 1 }
                }
            }
        ]);

        const summary = result[0] || {
            averageRating: 0,
            totalRatings: 0
        };

        return res.json({
            status: true,
            averageRating: Number(summary.averageRating.toFixed(1)),
            totalRatings: summary.totalRatings
        });

    } catch (err) {
        return res.status(500).json({
            status: false,
            msg: err.message
        });
    }
}


// Get logged-in citizen's rating
async function getMyRating(req, res) {
    try {
        const rating = await Rating.findOne({
            citizenId: req.user.id,
            vendorId: req.params.vendorId
        });

        return res.json({
            status: true,
            rating
        });

    } catch (err) {
        return res.status(500).json({
            status: false,
            msg: err.message
        });
    }
}


// Get vendor dashboard statistics
async function getMyVendorStats(req, res) {
    try {
        const vendor = req.vendor;

        const [favouriteCount, result] = await Promise.all([
            Favourite.countDocuments({
                vendorId: vendor._id
            }),

            Rating.aggregate([
                {
                    $match: {
                        vendorId: vendor._id
                    }
                },
                {
                    $group: {
                        _id: "$vendorId",
                        averageRating: { $avg: "$stars" },
                        totalRatings: { $sum: 1 }
                    }
                }
            ])
        ]);

        const summary = result[0] || {
            averageRating: 0,
            totalRatings: 0
        };

        return res.json({
            status: true,
            favouriteCount,
            averageRating: Number(summary.averageRating.toFixed(1)),
            totalRatings: summary.totalRatings
        });

    } catch (err) {
        return res.status(500).json({
            status: false,
            msg: err.message
        });
    }
}


module.exports = {
    submitRating,
    getVendorRating,
    getMyRating,
    getMyVendorStats
};
