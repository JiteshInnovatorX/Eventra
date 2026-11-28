var CitizenColRef = require("../models/ModelCitizen");
var readAadhaar = require("../config/readAadhaar");

function resolveCitizenEmail(req) {
    if (req.user && req.user.utype === "citizen") {
        return req.user.emailid.toLowerCase().trim();
    }
    return String(req.body.emailid || "").toLowerCase().trim();
}

function doSave(req, resp) {
    const emailid = resolveCitizenEmail(req);
    if (!emailid) {
        return resp.status(400).json({ status: false, msg: "Email ID is required" });
    }

    let doc = new CitizenColRef({
        ...req.body,
        emailid
    });
    doc.save()
        .then((res) => {
            console.log(res);
            resp.json({
                status: true,
                msg: "Citizen Record Saved Successfully",
                doc: res
            });
        })
        .catch((err) => {
            console.log(err);
            resp.status(err.code === 11000 ? 409 : 500).json({ status: false, msg: err.message });
        });
}

function doFind(req, resp) {
    let eid = resolveCitizenEmail(req);
    console.log("Searching citizen email:", eid);
    CitizenColRef.findOne({
        emailid: eid
    })
        .then((result) => {
            console.log("Database result:", result);
            if (result != null) {
                resp.json({ status: true, doc: result });
            } else {
                resp.json({ status: false, doc: "Record Not Found" });
            }
        })
        .catch((err) => {
            console.log(err);
            resp.status(500).json({ status: false, msg: err.message });
        });
}

function doUpdate(req, resp) {
    const emailid = resolveCitizenEmail(req);
    CitizenColRef.findOneAndUpdate(
        { emailid },
        {
            acardno: req.body.acardno,
            name: req.body.name,
            dob: req.body.dob,
            gender: req.body.gender,
            address: req.body.address,
            city: req.body.city,
            contact: req.body.contact
        },
        {
            new: true
        }
    )
        .then((res) => {
            resp.json({ status: true, msg: "Citizen Data Modified Successfully", doc: res });
        })
        .catch((err) => {
            resp.status(500).json({ status: false, msg: err.message });
        });
}

async function doReadPic(req, resp) {
    try {
        if (!req.files || !req.files.apic) {
            return resp.status(400).json({ status: false, msg: "Aadhaar image file is required" });
        }
        let file = req.files.apic;
        console.log("Aadhaar file received:", file.name);
        let result = await readAadhaar(
            file.data,
            file.mimetype
        );
        console.log("AI Data:", result);
        resp.json({ status: true, data: result });
    } catch (err) {
        console.log(err);
        resp.json({
            status: false,
            msg: err.message
        });
    }
}

module.exports = { doSave, doFind, doUpdate, doReadPic };
