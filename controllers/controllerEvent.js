var EventColRef = require("../models/ModelEvent");
var VendorColRef = require("../models/ModelVendor");

function doFindEvent(req,resp){
    EventColRef.find().then ((res) => 
        {resp.send(res);

        }).catch((err)=> {
            resp.send(err.message);
        });
}


function doFindCities(req,resp){
    VendorColRef.distinct("city").then((res) => {
        resp.send(res);
    })
    .catch((err) => {
        resp.send(err.message);
    })
}

function doFindServices(req,resp){
    let eventName = req.body.event;

    EventColRef.findOne({
        event: eventName
    })
    .then((res) => {
        if(res != null){
            resp.send(res.services);
        }
        else {
            resp.send([]);
        }
    })
    .catch((err) => {
        resp.send(err.message);
    })

}

function doFindVendors(req, resp)
{
    let cityName = req.body.city;
    let serviceName = req.body.service;

    console.log("City:", cityName);
    console.log("Service:", serviceName);

    console.log("Collection:", VendorColRef.collection.name);

    VendorColRef.countDocuments()
    .then((count) =>
    {
        console.log("Total Vendors:", count);

        return VendorColRef.findOne({
            city: cityName
        });
    })
    .then((vendor) =>
    {
        console.log("Vendor by City:", vendor);

        return VendorColRef.find({
            city: cityName,
            selectedCategories: serviceName
        });
    })
    .then((res) =>
    {
        console.log("Final Vendor Result:", res);

        resp.send(res);
    })
    .catch((err) =>
    {
        console.log(err);

        resp.send(err.message);
    });
}

module.exports = {doFindEvent, doFindCities, doFindServices, doFindVendors};