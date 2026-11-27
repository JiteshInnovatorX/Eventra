
var UserColRef =require("../models/ModelUser");
var {getCloudinaryObject} =require("../config/configCloud");

let cloudinary=getCloudinaryObject();

function doUnregister(req,resp)
    {
       let eid=req.body.emailid;
        UserColRef.findOneAndDelete({"emailid":eid}).then((result)=>{
                resp.json({status:true,msg:result})
        }).catch((err)=>{
            resp.json({status:false,msg:err})
        })
    }
function doLogin(req,resp)
    {
        let eid=req.body.emailid;
        UserColRef.findOne({"emailid":eid}).then((result)=>{
                if(result!=null)
                    resp.json({status:true,msg:result})
                else
                     resp.json({status:true,msg:"Invalid Emailid"})
        }).catch((err)=>{
            resp.json({status:false,msg:err})
        })

       
    }
    
    var path=require("path");


async function doSignup(req,resp)
    {
         
    let myUrl="nopic.jpg";
    if(req.files!=null)
    {
        let fileName=req.files.profilepic.name;
        // let fullPath=__dirname+"/uploads/"+fileName;
        let fullPath=path.join(__dirname,"..","uploads",fileName);
        console.log(fullPath);

        await req.files.profilepic.mv(fullPath);
       console.log("Uploaded Successfully");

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
            doc.save().then((res)=>{
                console.log(res)

                resp.json({status:true,"msg":"Record Saved Successfullyyy"})
            }).catch((err)=>{
                console.log(err);

                resp.json({status:false,"msg":err})
            });
       
    }

    async function doUpdate(req,resp)
    {
         
    let myUrl="nopic.jpg";
    if(req.files!=null)
    {
        let fileName=req.files.profilepic.name;
        // let fullPath=__dirname+"/uploads/"+fileName;
        let fullPath=path.join(__dirname,"..","uploads",fileName);
        console.log(fullPath);

        await req.files.profilepic.mv(fullPath);
       console.log("Uploaded Successfully");

       await cloudinary.uploader.upload(fullPath).then(function(picUrlResult)
        {
            myUrl=picUrlResult.url;   //will give u the url of ur pic on cloudinary server
            console.log("************")
            console.log(myUrl);
      });
    }

    //=====================================
    
             req.body.picurl=myUrl;  //new Propert added at runtime
            
            UserColRef.findOneAndUpdate({"emailid":req.body.emailid},{ pwd: req.body.pwd,
        dos: req.body.dos,
        picurl: req.body.picurl
    },
    { new: true }) .then((res)=>resp.send(res)).catch((err)=>resp.send(err.message));
       
    }

     function doFind(req, resp)
      {
    // console.log("Request body:", req.body);

    let eid = req.body.emailid;
    console.log("Searching email:", eid);

    UserColRef.findOne({"emailid": eid})
    .then((result) => {
        console.log("Database result:", result);

        if (result != null)
            resp.json({status: true, doc:result});
        else
            resp.json({status: false, doc: "Record Not Found"});
    })
    .catch((err) => {
        console.log(err);
        resp.status(500).json({status: false, msg: err.message});
    });
    }

    function showall(req,resp)
        {
            UserColRef.find().then((result)=>{
                resp.json({msg:result})
            }).catch((err)=>{
                    resp.json({msg:err})
            })
        }
    module.exports={doLogin,doSignup,doUnregister,showall, doFind, doUpdate}