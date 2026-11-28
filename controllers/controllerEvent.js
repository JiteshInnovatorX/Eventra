var path = require("path");
var EventColRef = require("../models/ModelEvent");
var VendorColRef = require("../models/ModelVendor");
var UserColRef = require("../models/ModelUsers");
var CitizenColRef = require("../models/ModelCitizen");
var { getCloudinaryObject } = require("../config/configCloud");

let cloudinary = getCloudinaryObject();

function doFindEvent(req, resp) {
    EventColRef.find({ event: { $exists: true, $ne: "" } })
        .then((res) => {
            resp.send(res);
        })
        .catch((err) => {
            resp.status(500).send(err.message);
        });
}

function doFindCities(req, resp) {
    VendorColRef.distinct("city", {
        isActive: { $ne: false },
        $or: [{ status: "Approved" }, { status: { $exists: false } }]
    })
        .then((res) => {
            resp.send(res.filter(Boolean));
        })
        .catch((err) => {
            resp.status(500).send(err.message);
        });
}

function doFindServices(req, resp) {
    let eventName = req.body.event;

    EventColRef.findOne({
        event: eventName
    })
        .then((res) => {
            if (res != null) {
                resp.send(res.services || []);
            } else {
                resp.send([]);
            }
        })
        .catch((err) => {
            resp.status(500).send(err.message);
        });
}

function doFindVendors(req, resp) {
    let cityName = req.body.city;
    let serviceName = req.body.service;

    VendorColRef.find({
        city: cityName,
        selectedCategories: serviceName,
        isActive: { $ne: false },
        $or: [{ status: "Approved" }, { status: { $exists: false } }]
    })
        .then((res) => {
            resp.send(res);
        })
        .catch((err) => {
            console.log(err);
            resp.status(500).send(err.message);
        });
}

async function doGetFeaturedAndStats(req, resp) {
    try {
        const [
            featuredEvents,
            totalCitizensUsers,
            totalCitizensDocs,
            totalVendors,
            totalEvents,
            eventRegAgg
        ] = await Promise.all([
            EventColRef.find({
                title: { $exists: true, $ne: "" },
                status: "Approved"
            })
                .sort({ date: 1, createdAt: -1 })
                .limit(6),
            UserColRef.countDocuments({ utype: "citizen" }),
            CitizenColRef.countDocuments(),
            VendorColRef.countDocuments({
                isActive: { $ne: false },
                $or: [{ status: "Approved" }, { status: { $exists: false } }]
            }),
            EventColRef.countDocuments({
                title: { $exists: true, $ne: "" },
                status: "Approved"
            }),
            EventColRef.aggregate([
                { $match: { title: { $exists: true, $ne: "" }, status: "Approved" } },
                { $group: { _id: null, totalReg: { $sum: { $ifNull: ["$registeredCount", 0] } } } }
            ])
        ]);

        const eventRegCount = eventRegAgg[0]?.totalReg || 0;

        return resp.json({
            status: true,
            events: featuredEvents,
            stats: {
                totalCitizens: Math.max(totalCitizensUsers, totalCitizensDocs),
                totalVendors,
                totalEvents,
                successfulRegistrations: eventRegCount + totalCitizensDocs
            }
        });
    } catch (err) {
        return resp.status(500).json({
            status: false,
            msg: err.message
        });
    }
}

async function doGetPublicEvents(req, resp) {
    try {
        const category = String(req.query.category || "").trim();
        const search = String(req.query.search || "").trim();

        const filter = {
            title: { $exists: true, $ne: "" },
            status: "Approved"
        };

        if (category && category !== "All") {
            filter.category = category;
        }

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { location: { $regex: search, $options: "i" } },
                { city: { $regex: search, $options: "i" } },
                { category: { $regex: search, $options: "i" } }
            ];
        }

        const events = await EventColRef.find(filter).sort({ date: 1, createdAt: -1 });
        return resp.json({ status: true, events });
    } catch (err) {
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

async function doCreateEvent(req, resp) {
    try {
        const { title, description, category, date, location, city, price, capacity } = req.body;
        if (!title || !category || !date || !location) {
            return resp.status(400).json({
                status: false,
                msg: "Event title, category, date, and location are required"
            });
        }

        let imageUrl = String(req.body.image || "").trim();
        if (req.files && req.files.image) {
            const fileObj = req.files.image;
            const fileName = `${Date.now()}_${fileObj.name}`;
            const fullPath = path.join(__dirname, "..", "uploads", fileName);
            await fileObj.mv(fullPath);
            const uploadRes = await cloudinary.uploader.upload(fullPath);
            imageUrl = uploadRes.secure_url || uploadRes.url;
        }

        const isAdmin = req.user.utype === "admin";
        const newEvent = await EventColRef.create({
            title: String(title).trim(),
            description: String(description || "").trim(),
            category: String(category).trim(),
            date: new Date(date),
            location: String(location).trim(),
            city: String(city || "").trim(),
            image: imageUrl,
            price: Number(price || 0),
            capacity: Number(capacity || 100),
            vendorEmail: req.user.emailid,
            vendorName: req.vendor ? (req.vendor.business || req.vendor.name) : (req.user.name || "Eventra Admin"),
            status: isAdmin ? "Approved" : "Pending",
            reviewedBy: isAdmin ? req.user.emailid : "",
            reviewedAt: isAdmin ? new Date() : null
        });

        return resp.status(201).json({
            status: true,
            msg: isAdmin
                ? "Event created and published successfully."
                : "Event submitted for Admin approval.",
            event: newEvent
        });
    } catch (err) {
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

async function doGetMyEvents(req, resp) {
    try {
        const events = await EventColRef.find({
            vendorEmail: req.user.emailid,
            title: { $exists: true, $ne: "" }
        }).sort({ createdAt: -1 });
        return resp.json({ status: true, events });
    } catch (err) {
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

module.exports = {
    doFindEvent,
    doFindCities,
    doFindServices,
    doFindVendors,
    doGetFeaturedAndStats,
    doGetPublicEvents,
    doCreateEvent,
    doGetMyEvents
};
