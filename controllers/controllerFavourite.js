const Favourite = require("../models/ModelFavourite");
const Vendor = require("../models/ModelVendor");

async function addFavourite(req, res) {
    try {
        const { vendorId } = req.params;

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

        await Favourite.findOneAndUpdate(
            {
                citizenId: req.user.id,
                vendorId: vendor._id
            },
            {
                $setOnInsert: {
                    citizenId: req.user.id,
                    vendorId: vendor._id
                }
            },
            { upsert: true, new: true }
        );

        return res.json({
            status: true,
            msg: "Vendor added to favourites"
        });
    } catch (err) {
        if (err.code === 11000) {
            return res.json({
                status: true,
                msg: "Vendor is already in favourites"
            });
        }

        return res.status(500).json({
            status: false,
            msg: err.message
        });
    }
}

async function removeFavourite(req, res) {
    try {
        await Favourite.findOneAndDelete({
            citizenId: req.user.id,
            vendorId: req.params.vendorId
        });

        return res.json({
            status: true,
            msg: "Vendor removed from favourites"
        });
    } catch (err) {
        return res.status(500).json({
            status: false,
            msg: err.message
        });
    }
}

async function getMyFavourites(req, res) {
    try {
        const favourites = await Favourite.find({
            citizenId: req.user.id
        }).sort({ createdAt: -1 });

        const vendorIds = favourites.map((item) => item.vendorId);

        const vendors = await Vendor.find({
            _id: { $in: vendorIds },
            status: "Approved",
            isActive: { $ne: false }
        }).select(
            "name emailid business city area address contact shoppicurl selectedCategories"
        );

        return res.json({
            status: true,
            vendors
        });
    } catch (err) {
        return res.status(500).json({
            status: false,
            msg: err.message
        });
    }
}

async function getFavouriteStatus(req, res) {
    try {
        const favourite = await Favourite.findOne({
            citizenId: req.user.id,
            vendorId: req.params.vendorId
        });

        return res.json({
            status: true,
            isFavourite: Boolean(favourite)
        });
    } catch (err) {
        return res.status(500).json({
            status: false,
            msg: err.message
        });
    }
}

module.exports = {
    addFavourite,
    removeFavourite,
    getMyFavourites,
    getFavouriteStatus
};