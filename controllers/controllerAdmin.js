const mongoose = require("mongoose");
const UserColRef = require("../models/ModelUsers");
const CitizenColRef = require("../models/ModelCitizen");
const VendorColRef = require("../models/ModelVendor");
const EventColRef = require("../models/ModelEvent");

async function readPaymentsCollection(query = {}, limit = 0) {
    try {
        const db = mongoose.connection.db;
        if (!db) return [];
        const collections = await db.listCollections({ name: "payments" }).toArray();
        if (collections.length === 0) return [];
        let cursor = db.collection("payments").find(query).sort({ paymentDate: -1, createdAt: -1 });
        if (limit > 0) {
            cursor = cursor.limit(limit);
        }
        return await cursor.toArray();
    } catch {
        return [];
    }
}

async function countPaymentsCollection() {
    try {
        const db = mongoose.connection.db;
        if (!db) return 0;
        const collections = await db.listCollections({ name: "payments" }).toArray();
        if (collections.length === 0) return 0;
        return await db.collection("payments").countDocuments();
    } catch {
        return 0;
    }
}

function formatMonthKey(dateVal) {
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return "Unknown";
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

async function buildMonthlyAnalytics() {
    const [users, events, payments] = await Promise.all([
        UserColRef.find({ utype: { $in: ["citizen", "vendor"] } }).select("utype dos").lean(),
        EventColRef.find({ title: { $exists: true, $ne: "" } }).select("status createdAt date category").lean(),
        readPaymentsCollection({}, 0)
    ]);

    const userMonthlyMap = {};
    for (const u of users) {
        const key = formatMonthKey(u.dos || u._id.getTimestamp());
        if (!userMonthlyMap[key]) {
            userMonthlyMap[key] = { month: key, citizens: 0, vendors: 0, total: 0 };
        }
        if (u.utype === "citizen") userMonthlyMap[key].citizens += 1;
        if (u.utype === "vendor") userMonthlyMap[key].vendors += 1;
        userMonthlyMap[key].total += 1;
    }

    const eventMonthlyMap = {};
    const eventStatusBreakdown = { Approved: 0, Pending: 0, Rejected: 0 };
    for (const ev of events) {
        const key = formatMonthKey(ev.createdAt || ev.date || ev._id.getTimestamp());
        if (!eventMonthlyMap[key]) {
            eventMonthlyMap[key] = { month: key, total: 0, approved: 0, pending: 0, rejected: 0 };
        }
        const st = ev.status || "Approved";
        eventMonthlyMap[key].total += 1;
        if (st === "Approved") {
            eventMonthlyMap[key].approved += 1;
            eventStatusBreakdown.Approved += 1;
        } else if (st === "Pending") {
            eventMonthlyMap[key].pending += 1;
            eventStatusBreakdown.Pending += 1;
        } else if (st === "Rejected") {
            eventMonthlyMap[key].rejected += 1;
            eventStatusBreakdown.Rejected += 1;
        }
    }

    const paymentMonthlyMap = {};
    let totalRevenue = 0;
    for (const p of payments) {
        const key = formatMonthKey(p.paymentDate || p.createdAt || Date.now());
        if (!paymentMonthlyMap[key]) {
            paymentMonthlyMap[key] = { month: key, count: 0, amount: 0 };
        }
        const amt = Number(p.amount || 0);
        paymentMonthlyMap[key].count += 1;
        if (!p.status || p.status === "Completed" || p.status === "Success") {
            paymentMonthlyMap[key].amount += amt;
            totalRevenue += amt;
        }
    }

    return {
        monthlyRegistrations: Object.values(userMonthlyMap).sort((a, b) => a.month.localeCompare(b.month)).slice(-12),
        monthlyEvents: Object.values(eventMonthlyMap).sort((a, b) => a.month.localeCompare(b.month)).slice(-12),
        monthlyPayments: Object.values(paymentMonthlyMap).sort((a, b) => a.month.localeCompare(b.month)).slice(-12),
        eventStatusBreakdown,
        totalRevenue
    };
}

async function getOverview(req, resp) {
    try {
        const [
            totalCitizens,
            totalVendors,
            totalEvents,
            pendingVendorsCount,
            pendingEventsCount,
            totalTransactions,
            recentRegistrations,
            recentEvents,
            pendingVendorApprovals,
            pendingEventApprovals,
            recentTransactions,
            analytics
        ] = await Promise.all([
            UserColRef.countDocuments({ utype: "citizen" }),
            VendorColRef.countDocuments(),
            EventColRef.countDocuments({ title: { $exists: true, $ne: "" } }),
            VendorColRef.countDocuments({ status: "Pending" }),
            EventColRef.countDocuments({ title: { $exists: true, $ne: "" }, status: "Pending" }),
            countPaymentsCollection(),
            UserColRef.find({ utype: { $in: ["citizen", "vendor"] } })
                .select("name emailid utype isEmailVerified isActive dos")
                .sort({ dos: -1 })
                .limit(6)
                .lean(),
            EventColRef.find({ title: { $exists: true, $ne: "" } })
                .sort({ createdAt: -1 })
                .limit(6)
                .lean(),
            VendorColRef.find({ status: "Pending" })
                .sort({ createdAt: -1 })
                .limit(6)
                .lean(),
            EventColRef.find({ title: { $exists: true, $ne: "" }, status: "Pending" })
                .sort({ createdAt: -1 })
                .limit(6)
                .lean(),
            readPaymentsCollection({}, 6),
            buildMonthlyAnalytics()
        ]);

        return resp.json({
            status: true,
            stats: {
                totalCitizens,
                totalVendors,
                totalEvents,
                pendingVendorApprovals: pendingVendorsCount,
                pendingEventApprovals: pendingEventsCount,
                totalTransactions,
                totalRevenue: analytics.totalRevenue
            },
            recentRegistrations,
            recentEvents,
            pendingVendorApprovals,
            pendingEventApprovals,
            recentTransactions,
            analytics
        });
    } catch (err) {
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

async function getCitizens(req, resp) {
    try {
        const search = String(req.query.search || "").toLowerCase().trim();
        const statusFilter = String(req.query.status || "all").toLowerCase();

        const [users, citizenProfiles] = await Promise.all([
            UserColRef.find({ utype: "citizen" })
                .select("name emailid utype isEmailVerified isActive dos")
                .sort({ dos: -1 })
                .lean(),
            CitizenColRef.find().lean()
        ]);

        const profileMap = new Map();
        for (const p of citizenProfiles) {
            if (p.emailid) {
                profileMap.set(p.emailid.toLowerCase().trim(), p);
            }
        }

        let merged = users.map((u) => {
            const prof = profileMap.get(u.emailid.toLowerCase().trim()) || {};
            return {
                _id: u._id,
                emailid: u.emailid,
                name: prof.name || u.name || "",
                isEmailVerified: u.isEmailVerified !== false,
                isActive: u.isActive !== false,
                dos: u.dos,
                acardno: prof.acardno || "",
                dob: prof.dob || "",
                gender: prof.gender || "",
                address: prof.address || "",
                city: prof.city || "",
                contact: prof.contact || "",
                hasKycProfile: Boolean(prof._id)
            };
        });

        if (statusFilter === "active") {
            merged = merged.filter((c) => c.isActive);
        } else if (statusFilter === "inactive") {
            merged = merged.filter((c) => !c.isActive);
        }

        if (search) {
            merged = merged.filter((c) =>
                (c.name || "").toLowerCase().includes(search) ||
                (c.emailid || "").toLowerCase().includes(search) ||
                (c.city || "").toLowerCase().includes(search) ||
                (c.contact || "").toLowerCase().includes(search)
            );
        }

        return resp.json({ status: true, citizens: merged });
    } catch (err) {
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

async function toggleCitizenStatus(req, resp) {
    try {
        const { id } = req.params;
        const user = await UserColRef.findOne({ _id: id, utype: "citizen" });
        if (!user) {
            return resp.status(404).json({ status: false, msg: "Citizen account not found" });
        }

        const nextActive = typeof req.body.isActive === "boolean" ? req.body.isActive : !(user.isActive !== false);
        user.isActive = nextActive;
        await user.save();

        return resp.json({
            status: true,
            msg: `Citizen account ${nextActive ? "activated" : "deactivated"} successfully`,
            isActive: nextActive
        });
    } catch (err) {
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

async function getVendors(req, resp) {
    try {
        const statusFilter = String(req.query.status || "All");
        const search = String(req.query.search || "").toLowerCase().trim();

        const [vendors, vendorUsers] = await Promise.all([
            VendorColRef.find().sort({ createdAt: -1 }).lean(),
            UserColRef.find({ utype: "vendor" })
                .select("emailid name isEmailVerified isActive dos")
                .lean()
        ]);

        const userMap = new Map();
        for (const u of vendorUsers) {
            userMap.set(u.emailid.toLowerCase().trim(), u);
        }

        let merged = vendors.map((v) => {
            const u = userMap.get((v.emailid || "").toLowerCase().trim()) || {};
            return {
                ...v,
                status: v.status || "Approved",
                isActive: v.isActive !== false && u.isActive !== false,
                isEmailVerified: u.isEmailVerified !== false,
                userRegisteredAt: u.dos || v.createdAt
            };
        });

        if (statusFilter !== "All") {
            merged = merged.filter((v) => v.status === statusFilter);
        }

        if (search) {
            merged = merged.filter((v) =>
                (v.business || "").toLowerCase().includes(search) ||
                (v.name || "").toLowerCase().includes(search) ||
                (v.emailid || "").toLowerCase().includes(search) ||
                (v.city || "").toLowerCase().includes(search)
            );
        }

        return resp.json({ status: true, vendors: merged });
    } catch (err) {
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

async function approveVendor(req, resp) {
    try {
        const { id } = req.params;
        const vendor = await VendorColRef.findByIdAndUpdate(
            id,
            {
                status: "Approved",
                rejectionReason: "",
                isActive: true,
                reviewedBy: req.user.emailid,
                reviewedAt: new Date()
            },
            { new: true }
        );

        if (!vendor) {
            return resp.status(404).json({ status: false, msg: "Vendor not found" });
        }

        await UserColRef.findOneAndUpdate(
            { emailid: vendor.emailid.toLowerCase().trim() },
            { isActive: true }
        );

        return resp.json({
            status: true,
            msg: `${vendor.business || vendor.name} approved successfully`,
            vendor
        });
    } catch (err) {
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

async function rejectVendor(req, resp) {
    try {
        const { id } = req.params;
        const reason = String(req.body.reason || "").trim();

        if (!reason) {
            return resp.status(400).json({ status: false, msg: "Rejection reason is required" });
        }

        const vendor = await VendorColRef.findByIdAndUpdate(
            id,
            {
                status: "Rejected",
                rejectionReason: reason,
                reviewedBy: req.user.emailid,
                reviewedAt: new Date()
            },
            { new: true }
        );

        if (!vendor) {
            return resp.status(404).json({ status: false, msg: "Vendor not found" });
        }

        return resp.json({
            status: true,
            msg: `${vendor.business || vendor.name} rejected`,
            vendor
        });
    } catch (err) {
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

async function toggleVendorStatus(req, resp) {
    try {
        const { id } = req.params;
        const vendor = await VendorColRef.findById(id);
        if (!vendor) {
            return resp.status(404).json({ status: false, msg: "Vendor not found" });
        }

        const nextActive = typeof req.body.isActive === "boolean" ? req.body.isActive : !(vendor.isActive !== false);
        vendor.isActive = nextActive;
        await vendor.save();

        await UserColRef.findOneAndUpdate(
            { emailid: vendor.emailid.toLowerCase().trim() },
            { isActive: nextActive }
        );

        return resp.json({
            status: true,
            msg: `Vendor ${nextActive ? "activated" : "deactivated"} successfully`,
            isActive: nextActive
        });
    } catch (err) {
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

async function getEvents(req, resp) {
    try {
        const statusFilter = String(req.query.status || "All");
        const timeframe = String(req.query.timeframe || "all").toLowerCase();
        const search = String(req.query.search || "").toLowerCase().trim();

        const query = { title: { $exists: true, $ne: "" } };
        if (statusFilter !== "All") {
            query.status = statusFilter;
        }

        const now = new Date();
        if (timeframe === "upcoming") {
            query.date = { $gte: now };
        } else if (timeframe === "completed") {
            query.date = { $lt: now };
        }

        let events = await EventColRef.find(query).sort({ createdAt: -1 }).lean();

        if (search) {
            events = events.filter((ev) =>
                (ev.title || "").toLowerCase().includes(search) ||
                (ev.category || "").toLowerCase().includes(search) ||
                (ev.location || "").toLowerCase().includes(search) ||
                (ev.vendorEmail || "").toLowerCase().includes(search)
            );
        }

        return resp.json({ status: true, events });
    } catch (err) {
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

async function approveEvent(req, resp) {
    try {
        const { id } = req.params;
        const ev = await EventColRef.findByIdAndUpdate(
            id,
            {
                status: "Approved",
                rejectionReason: "",
                reviewedBy: req.user.emailid,
                reviewedAt: new Date()
            },
            { new: true }
        );
        if (!ev) {
            return resp.status(404).json({ status: false, msg: "Event not found" });
        }
        return resp.json({ status: true, msg: "Event approved and published", event: ev });
    } catch (err) {
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

async function rejectEvent(req, resp) {
    try {
        const { id } = req.params;
        const reason = String(req.body.reason || "").trim();
        if (!reason) {
            return resp.status(400).json({ status: false, msg: "Rejection reason is required" });
        }
        const ev = await EventColRef.findByIdAndUpdate(
            id,
            {
                status: "Rejected",
                rejectionReason: reason,
                reviewedBy: req.user.emailid,
                reviewedAt: new Date()
            },
            { new: true }
        );
        if (!ev) {
            return resp.status(404).json({ status: false, msg: "Event not found" });
        }
        return resp.json({ status: true, msg: "Event rejected", event: ev });
    } catch (err) {
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

async function deleteEvent(req, resp) {
    try {
        const { id } = req.params;
        const ev = await EventColRef.findByIdAndDelete(id);
        if (!ev) {
            return resp.status(404).json({ status: false, msg: "Event not found" });
        }
        return resp.json({ status: true, msg: "Event removed successfully" });
    } catch (err) {
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

async function getPayments(req, resp) {
    try {
        const search = String(req.query.search || "").toLowerCase().trim();
        const statusFilter = String(req.query.status || "All");

        let payments = await readPaymentsCollection({}, 0);

        if (statusFilter !== "All") {
            payments = payments.filter((p) => (p.status || "") === statusFilter);
        }

        if (search) {
            payments = payments.filter((p) =>
                String(p.transactionId || p._id || "").toLowerCase().includes(search) ||
                String(p.userEmail || p.emailid || "").toLowerCase().includes(search) ||
                String(p.eventTitle || p.event || "").toLowerCase().includes(search)
            );
        }

        return resp.json({ status: true, payments });
    } catch (err) {
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

async function getAnalytics(req, resp) {
    try {
        const [analytics, vendorStats, recentUsers] = await Promise.all([
            buildMonthlyAnalytics(),
            VendorColRef.aggregate([
                { $group: { _id: { $ifNull: ["$status", "Approved"] }, count: { $sum: 1 } } }
            ]),
            UserColRef.find({ utype: { $in: ["citizen", "vendor"] } })
                .select("name emailid utype dos isEmailVerified")
                .sort({ dos: -1 })
                .limit(10)
                .lean()
        ]);

        const vendorBreakdown = { Approved: 0, Pending: 0, Rejected: 0 };
        for (const item of vendorStats) {
            vendorBreakdown[item._id] = item.count;
        }

        return resp.json({
            status: true,
            ...analytics,
            vendorBreakdown,
            recentActivity: recentUsers
        });
    } catch (err) {
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

module.exports = {
    getOverview,
    getCitizens,
    toggleCitizenStatus,
    getVendors,
    approveVendor,
    rejectVendor,
    toggleVendorStatus,
    getEvents,
    approveEvent,
    rejectEvent,
    deleteEvent,
    getPayments,
    getAnalytics
};
