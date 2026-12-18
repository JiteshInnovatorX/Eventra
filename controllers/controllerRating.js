const Rating = require("../models/ModelRating");
const Vendor = require("../models/ModelVendor");

async function submitRating(req, res) {
    try {
        const { vendorId } = req.params;
        const stars = Number(req.body.stars);
        const review = String(req.body.review || "").trim();

        if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
            return res.status(400).json({
                status: false,
                msg: "Rating must be between 1 and 5 stars"
            });
        }

        if (review.length > 500) {
            return res.status(400).json({
                status: false,
                msg: "Review cannot exceed 500 characters"
            });
        }

        const vendor = await Vendor.findOne({
            _id: vendorId,
            status: "Approved",
            isActive: { $ne: false }
        });

        if (!vendor) {
            return res.status(404).json({
                status: false,
                msg: "Vendor not found or unavailable"
            });
        }

        const rating = await Rating.findOneAndUpdate(
            {
                citizenId: req.user.id,
                vendorId: vendor._id
            },
            {
                $set: { stars, review },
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
            msg: "Your rating has been saved",
            rating
        });
    } catch (err) {
        return res.status(500).json({
            status: false,
            msg: err.message
        });
    }
}

async function getVendorRating(req, res) {
    try {
        const vendorId = req.params.vendorId;

        const result = await Rating.aggregate([
            { $match: { vendorId: new (require("mongoose").Types.ObjectId)(vendorId) } },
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

async function getMyVendorStats(req, res) {
    try {
        const vendor = req.vendor;

        const [favouriteCount, result] = await Promise.all([
            require("../models/ModelFavourite").countDocuments({
                vendorId: vendor._id
            }),
            Rating.aggregate([
                { $match: { vendorId: vendor._id } },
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