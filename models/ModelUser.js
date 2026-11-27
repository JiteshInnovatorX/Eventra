var mongoose=require("mongoose")

                   
let colDesign = {
    emailid: { type: String, required: true, index: true, unique: true },
    pwd: String,
    dos: { type: Date, default: Date.now },
    picurl: String
}
var ver = {
    versionKey: false, // to avoid __v field in table come by default
};
let ScheemaClass = mongoose.Schema; //schema is a class
let collectionObj = new ScheemaClass(colDesign, ver);  //instanation of SchemaClass
let UserColRef = mongoose.model( "sep26", collectionObj,"trainees");
 module.exports=UserColRef;