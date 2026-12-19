var VendorColRef = require("../models/ModelVendor");
var UserColRef = require("../models/ModelUsers");
var { getCloudinaryObject } = require("../config/configCloud");

let cloudinary = getCloudinaryObject();
var path = require("path");

async function uploadVendorFile(fileObj) {
    let fileName = `${Date.now()}_${fileObj.name}`;
    let fullPath = path.join(__dirname, "..", "uploads", fileName);
    await fileObj.mv(fullPath);
    const picUrlResult = await cloudinary.uploader.upload(fullPath);
    return picUrlResult.secure_url || picUrlResult.url;
}

async function doUpdateBusinessDetails(req, resp) {
    try {
        const emailid = req.user.emailid.toLowerCase().trim();
        const { city, area } = req.body;
        const selectedCategories = parseCategories(req.body.selectedCategories);

        if (!city || !String(city).trim()) {
            return resp.status(400).json({
                status: false,
                msg: "City is required"
            });
        }

        if (!Array.isArray(selectedCategories) || selectedCategories.length === 0) {
            return resp.status(400).json({
                status: false,
                msg: "Select at least one business category"
            });
        }

        const updated = await VendorColRef.findOneAndUpdate(
            {
                emailid,
                status: "Approved",
                isActive: { $ne: false }
            },
            {
                $set: {
                    city: String(city).trim(),
                    area: String(area || "").trim(),
                    selectedCategories
                }
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updated) {
            return resp.status(404).json({
                status: false,
                msg: "Approved vendor profile not found"
            });
        }

        return resp.json({
            status: true,
            msg: "Business details updated successfully",
            doc: updated
        });

    } catch (err) {
        console.error("Business details update error:", err);

        return resp.status(500).json({
            status: false,
            msg: err.message
        });
    }
}

function parseCategories(rawCategories) {
    if (Array.isArray(rawCategories)) {
        return rawCategories;
    }
    if (typeof rawCategories === "string" && rawCategories.trim() !== "") {
        try {
            return JSON.parse(rawCategories);
        } catch {
            return rawCategories.split(",").map((c) => c.trim()).filter(Boolean);
        }
    }
    return [];
}

async function doSignup(req, resp) {
    try {
        const emailid = (req.user && req.user.utype === "vendor"
            ? req.user.emailid
            : String(req.body.emailid || "")
        ).toLowerCase().trim();

        if (!emailid) {
            return resp.status(400).json({
                status: false,
                msg: "Verified email address is required"
            });
        }

        const userRecord = await UserColRef.findOne({ emailid });
        if (!userRecord || userRecord.utype !== "vendor" || userRecord.isEmailVerified === false) {
            return resp.status(403).json({
                status: false,
                msg: "Please sign up as a Vendor and complete email OTP verification first."
            });
        }

        const existingVendor = await VendorColRef.findOne({ emailid });
        if (existingVendor) {
            return resp.status(409).json({
                status: false,
                msg: "Vendor profile already exists for this email. Use Fetch & Update instead.",
                doc: existingVendor
            });
        }

        if (!req.body.name || !req.body.contact || !req.body.business || !req.body.address || !req.body.city) {
            return resp.status(400).json({
                status: false,
                msg: "Owner name, contact, business name, address, and city are required"
            });
        }

        let shopUrl = "nopic.jpg";
        let certUrl = "nopic.jpg";

        if (req.files && req.files.shoppicurl) {
            shopUrl = await uploadVendorFile(req.files.shoppicurl);
        }

        if (req.files && req.files.certpicurl) {
            certUrl = await uploadVendorFile(req.files.certpicurl);
        }

        const selectedCategories = parseCategories(req.body.selectedCategories);

        const doc = new VendorColRef({
            emailid,
            name: String(req.body.name || "").trim(),
            contact: String(req.body.contact || "").trim(),
            business: String(req.body.business || "").trim(),
            area: String(req.body.area || "").trim(),
            address: String(req.body.address || "").trim(),
            city: String(req.body.city || "").trim(),
            estd: String(req.body.estd || "").trim(),
            description: String(req.body.description || "").trim(),
            selectedCategories,
            website: String(req.body.website || "").trim(),
            insta: String(req.body.insta || "").trim(),
            shoppicurl: shopUrl,
            certpicurl: certUrl,
            status: "Pending",
            rejectionReason: "",
            isActive: true
        });

        const saved = await doc.save();

        return resp.status(201).json({
            status: true,
            msg: "Vendor registration submitted successfully. Your application is pending Admin approval.",
            doc: saved
        });
    } catch (err) {
        console.error("Vendor signup error:", err);
        return resp.status(500).json({
            status: false,
            msg: err.message || "Vendor save failed"
        });
    }
}

async function doFind(req, resp) {
    try {
        let eid = (req.user && req.user.utype === "vendor"
            ? req.user.emailid
            : String(req.body.emailid || "")
        ).toLowerCase().trim();

        if (!eid) {
            return resp.status(400).json({ status: false, msg: "Email ID is required" });
        }

        const result = await VendorColRef.findOne({ emailid: eid });
        if (result != null) {
            return resp.json({ status: true, doc: result });
        }
        return resp.json({ status: false, doc: "Record Not Found" });
    } catch (err) {
        console.log(err);
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

async function doUpdate(req, resp) {
    try {
        const emailid = (req.user && req.user.utype === "vendor"
            ? req.user.emailid
            : String(req.body.emailid || "")
        ).toLowerCase().trim();

        if (!emailid) {
            return resp.status(400).json({ status: false, msg: "Email ID is required" });
        }

        const existing = await VendorColRef.findOne({ emailid });
        if (!existing) {
            return resp.status(404).json({
                status: false,
                msg: "Vendor record not found. Please save registration first."
            });
        }

        let myShopUrl = existing.shoppicurl || "nopic.jpg";
        let myCertUrl = existing.certpicurl || "nopic.jpg";

        if (req.files && req.files.shoppicurl) {
            myShopUrl = await uploadVendorFile(req.files.shoppicurl);
        } else if (typeof req.body.shoppicurl === "string" && req.body.shoppicurl.trim() !== "") {
            myShopUrl = req.body.shoppicurl;
        }

        if (req.files && req.files.certpicurl) {
            myCertUrl = await uploadVendorFile(req.files.certpicurl);
        } else if (typeof req.body.certpicurl === "string" && req.body.certpicurl.trim() !== "") {
            myCertUrl = req.body.certpicurl;
        }

        const selectedCategories = parseCategories(req.body.selectedCategories);

        // If previously rejected and vendor updates details, return to Pending for re-review
        const nextStatus = existing.status === "Rejected" ? "Pending" : (existing.status || "Pending");
        const nextRejectionReason = existing.status === "Rejected" ? "" : (existing.rejectionReason || "");

        const updated = await VendorColRef.findOneAndUpdate(
            { emailid },
            {
                name: req.body.name,
                contact: req.body.contact,
                business: req.body.business,
                area: req.body.area,
                address: req.body.address,
                city: req.body.city,
                estd: req.body.estd,
                description: req.body.description !== undefined ? req.body.description : existing.description,
                selectedCategories,
                website: req.body.website,
                insta: req.body.insta,
                shoppicurl: myShopUrl,
                certpicurl: myCertUrl,
                status: nextStatus,
                rejectionReason: nextRejectionReason
            },
            { new: true }
        );

        return resp.json({
            status: true,
            msg: nextStatus === "Pending" && existing.status === "Rejected"
                ? "Vendor application updated and resubmitted for Admin approval."
                : "Vendor profile updated successfully.",
            doc: updated
        });
    } catch (err) {
        console.error("Vendor update error:", err);
        return resp.status(500).json({ status: false, msg: err.message });
    }
}

module.exports = { doSignup, doFind, doUpdate,  doUpdateBusinessDetails };
