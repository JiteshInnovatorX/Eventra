var express=require("express");


var app=express();
app.listen(2008,function(){
    console.log("Server Started");
})

app.use(express.urlencoded(true)); //convert POST data to JSON object


///================================================
var fileuploader=require("express-fileupload");
app.use(fileuploader());
var cloudinary=require("cloudinary").v2;

require('dotenv').config();//reading .env file
var mongoose=require("mongoose")

//var mongoose = require("mongoose")


cloudinary.config({ 
            cloud_name:process.env.CLOUD_NAME, 
            api_key:process.env.CLOUD_API , 
            api_secret: process.env.CLOUD_KEY // Click 'View API Keys' above to copy your API secret
        });
//-------Mongoose-----------
        let url=process.env.ATLAS_URL;

        const dns = require('dns');
        dns.setServers(['8.8.8.8', '8.8.4.4']);

        mongoose.connect(url).then(
                    () => console.log("Connect to Mongodb"))
                    .catch((err) => console.log(err.message))

        
                    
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
let UserColRef = mongoose.model("UsersSep26", collectionObj);//(nameOfCollection,collectSchemaObject)
//UserColRef is a class 

//let schemaClass = mongoose.Schema;
//let collectionObj = new ScheemaClass(colDesign, ver); table ka design bna hai
//let UserRef = mongoose("UsesSep26", collectionObj);


app.post("/save-profile",async function(req,resp)
{
    //File Uploading
    let msg="File not Uploaded";
    let myUrl="nopic.jpg";
    if(req.files!=null)
    {
        let fileName=req.files.profilePic.name;
        let fullPath=__dirname+"/uploads/"+fileName;
        await req.files.profilePic.mv(fullPath);
        msg="Uploaded Successfully";

       await cloudinary.uploader.upload(fullPath).then(function(picUrlResult)
        {
            myUrl=picUrlResult.url;   //will give u the url of ur pic on cloudinary server
            console.log("************")
            console.log(myUrl);
      });
    }

    //=====================================
    
   req.body.picurl=myUrl;  //new Propert added at runtime
   let doc=new UserColRef(req.body);
   doc.save().then((res)=>resp.send(res)).catch((err)=>resp.send(err.message));
     
    
})
//---------------------------
     
//0app.post("/update-record",async function(req,resp)
/*
    //File Uploading
    let msg="File not Uploaded";
    let myUrl="nopic.jpg";
    if(req.files!=null)
    {
        let fileName=req.files.profilePic.name;
        let fullPath=__dirname+"/uploads/"+fileName;
        await req.files.profilePic.mv(fullPath);
        msg="Uploaded Successfully";

       await cloudinary.uploader.upload(fullPath).then(function(picUrlResult)
        {
            myUrl=picUrlResult.url;   //will give u the url of ur pic on cloudinary server
            console.log("************")
            console.log(myUrl);
      });
    }
    else
    {
        myUrl=req.body.hdn;
    }*/
    app.post("/update-record", async function(req, resp)
{
    UserColRef.findOneAndUpdate(
        { emailid: req.body.emailid },

        {
            pwd: req.body.pwd
        },

        { new: true }
    )
    .then((result) => {

        if (result != null)
            resp.send(result);
        else
            resp.send("Invalid Emailid");

    })
    .catch((err) => {
        resp.send(err.message);
    });
});

   
    

//=========================
app.post("/delete-user",function(req,resp){
    let emailKuch= req.body.emailid;
             UserColRef.findOneAndDelete({emailid:emailKuch})
             .then((result)=>{
                   if(result!=null)
                    resp.json({status:true,msg:"Deleted Successfully"})
                else
                        resp.json({status:true,msg:"Invalid Emailid"})
                       
                })
             .catch((err)=>resp.json({status:false,msg:err.message}))                          
    
})

app.post("/show-all",function(req,resp){
  
                                        //? is called in Parameter
     mysqlCon.query("select * from profiles26 ",function(err,resultJSONAry) {
        if(err==null)
              {
                console.log(resultJSONAry)
                resp.send(resultJSONAry)
                
              }
        else
                resp.send(err.message);
    })
})

//AJAX
app.get("/fetch-one",function(req,resp){
  
    let email=req.query.emailidKuch;
                                        //? is called in Parameter
   
})
