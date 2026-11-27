var mongoose = require("mongoose");

let colDesign = {//js object defined, defined krta hai ki db 
    //mein user ka document structure kaisa hoga
    utype : {
        type: String,
        required : true,
        enum : ["citizen", "vendor"]
    },

    emailid: {
        type: String,
        required: true,
        index: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    pwd: {
        type: String,
        required: true
    },

    dos: {
        type: Date,
        default: Date.now
    },

    picurl: {
        type: String,
        default: "nopic.jpg"
    }

}


let ver = {
    versionKey: false
};


let collectionObj = new mongoose.Schema(colDesign, mongoose.ver);

let UserColRef = mongoose.model("Users",collectionObj,"users"
);

//Users- Mongoose model da naam
//collectionObj - data da structure / rules
//users - MongoDB ch actual collection da naam 


module.exports = UserColRef