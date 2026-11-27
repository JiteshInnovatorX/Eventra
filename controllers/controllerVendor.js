var VendorColRef = require("../models/ModelVendor");
var { getCloudinaryObject } = require("../config/configCloud");

let cloudinary = getCloudinaryObject();

var path = require("path");


async function doSignup(req, resp)
{
    let shopUrl = "nopic.jpg";
    let certUrl = "nopic.jpg";


    if (req.files != null && req.files.shoppicurl != null)
    {
        let fileName = req.files.shoppicurl.name;

        let fullPath = path.join(
            __dirname,
            "..",
            "uploads",
            fileName
        );

        console.log(fullPath);

        await req.files.shoppicurl.mv(fullPath);

        console.log("Shop Picture Uploaded Successfully");


        await cloudinary.uploader.upload(fullPath)
        .then(function(picUrlResult)
        {
            shopUrl = picUrlResult.url;

            console.log("************");
            console.log(shopUrl);
        });
    }

    if (req.files != null && req.files.certpicurl != null)
    {
        let fileName = req.files.certpicurl.name;

        let fullPath = path.join(
            __dirname,
            "..",
            "uploads",
            fileName
        );

        console.log(fullPath);

        await req.files.certpicurl.mv(fullPath);

        console.log("Business Certificate Uploaded Successfully");


        await cloudinary.uploader.upload(fullPath)
        .then(function(picUrlResult)
        {
            certUrl = picUrlResult.url;

            console.log("************");
            console.log(certUrl);
        });
    }

    if (req.body.selectedCategories != null)
    {
        req.body.selectedCategories =
            JSON.parse(req.body.selectedCategories);
    }

    req.body.shoppicurl = shopUrl;
    req.body.certpicurl = certUrl;

    let doc = new VendorColRef(req.body);

    doc.save()
    .then((res) =>
    {
        console.log(res);

        resp.json({
            status: true,
            msg: "Vendor Record Saved Successfully"
        });
    })
    .catch((err) =>
    {
        console.log(err);

        resp.json({
            status: false,
            msg: err
        });
    });

}

function doFind(req, resp)
{
    let eid = req.body.emailid;
    console.log("Searching vendor email:", eid);

    VendorColRef.findOne({"emailid": eid})
    .then((result) => {
        console.log("Database result:", result);

        if (result != null)
            resp.json({status: true, doc: result});
        else
            resp.json({status: false, doc: "Record Not Found"});
    })
    .catch((err) => {
        console.log(err);
        resp.status(500).json({status: false, msg: err.message});
    });
}

async function doUpdate(req, resp)
{
    let myShopUrl = req.body.shoppicurl;
    let myCertUrl = req.body.certpicurl;

    if (req.files != null && req.files.shoppicurl != null)
    {
        let fileName = req.files.shoppicurl.name;
        let fullPath = path.join(__dirname, "..", "uploads", fileName);

        console.log(fullPath);

        await req.files.shoppicurl.mv(fullPath);
        console.log("Shop Picture Uploaded Successfully");

        await cloudinary.uploader.upload(fullPath)
        .then(function(picUrlResult)
        {
            myShopUrl = picUrlResult.url;

            console.log("************");
            console.log(myShopUrl);
        });
    }

    if (req.files != null && req.files.certpicurl != null)
    {
        let fileName = req.files.certpicurl.name;
        let fullPath = path.join(__dirname, "..", "uploads", fileName);

        console.log(fullPath);

        await req.files.certpicurl.mv(fullPath);
        console.log("Business Certificate Uploaded Successfully");

        await cloudinary.uploader.upload(fullPath)
        .then(function(picUrlResult)
        {
            myCertUrl = picUrlResult.url;

            console.log("************");
            console.log(myCertUrl);
        });
    }

    if (req.body.selectedCategories != null)
    {
        req.body.selectedCategories =
            JSON.parse(req.body.selectedCategories);
    }

    VendorColRef.findOneAndUpdate(
        {"emailid": req.body.emailid},
        {
            name: req.body.name,
            contact: req.body.contact,
            business: req.body.business,
            area: req.body.area,
            address: req.body.address,
            city: req.body.city,
            estd: req.body.estd,
            selectedCategories: req.body.selectedCategories,
            website: req.body.website,
            insta: req.body.insta,
            shoppicurl: myShopUrl,
            certpicurl: myCertUrl
        },
        { new: true }
    )
    .then((res) => resp.send(res))
    .catch((err) => resp.send(err.message));
}




module.exports = {doSignup, doFind, doUpdate};