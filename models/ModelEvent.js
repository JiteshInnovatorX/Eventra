var mongoose = require("mongoose");
let colDesign = {event:String, services:[String]};

var ver = {versionKey: false};

let SchemaClass = mongoose.Schema;

let CollectionObj = new SchemaClass(colDesign, ver);
let EventColRef = mongoose.model("Event", CollectionObj, "events");

module.exports = EventColRef;