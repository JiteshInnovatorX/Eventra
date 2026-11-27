var mongoose = require("mongoose");


let colDesign = {

    emailid: {
        type: String,
        required: true,
        index: true,
        unique: true
    },

    name: String,
    contact: String,
    business: String,
    area: String,
    address: String,
    city: String,
    estd: String,
    selectedCategories: [String],
    website: String,
    insta: String,
    shoppicurl: String,
    certpicurl: String
};


var ver = {
    versionKey: false
};


let ScheemaClass = mongoose.Schema;

let collectionObj = new ScheemaClass(colDesign, ver);


let VendorColRef = mongoose.model(
    "Vendor",
    collectionObj,
    "vendors"
);


module.exports = VendorColRef;