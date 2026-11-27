var CitizenColRef = require("../models/ModelCitizen");
var readAadhaar = require("../config/readAadhaar");


function doSave(req, resp)
{
    let doc = new CitizenColRef(req.body);
    doc.save()
    .then((res) =>
    {
        console.log(res);
        resp.json({
            status: true,
            msg: "Citizen Record Saved Successfully"
        });
    })
    .catch((err) =>
    {console.log(err);
        resp.json({status: false, msg: err.message});
    });
}

function doFind(req, resp)
{
    let eid = req.body.emailid;
    console.log("Searching citizen email:", eid);
    CitizenColRef.findOne({
        "emailid": eid
    })
    .then((result) =>
    {console.log("Database result:", result);
        if (result != null)
        {
            resp.json({status: true, doc: result});
        }
        else
        {
            resp.json({status: false, doc: "Record Not Found"});
        }
    })
    .catch((err) =>
    {
        console.log(err);
        resp.status(500).json({status: false, msg: err.message});
    });
}

function doUpdate(req, resp)
{
    CitizenColRef.findOneAndUpdate({"emailid": req.body.emailid},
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
        resp.send(res);
    })
    .catch((err) =>
    {
        resp.send(err.message);
    });
}
async function doReadPic(req, resp)
{
    try
    {
        let file = req.files.apic;
        console.log("Aadhaar file received:", file.name);
        let result = await readAadhaar(
            file.data,
            file.mimetype
        );
        console.log("AI Data:", result);
        resp.json({status: true,data: result});
    }
    catch(err)
    {
        console.log(err);
        resp.json({
            status: false,
            msg: err.message
        });
    }
}

module.exports = {doSave,doFind,doUpdate, doReadPic};