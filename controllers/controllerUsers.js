var UserColRef = require("../models/ModelUsers");
const crypto = require("crypto");
var jwt = require("jsonwebtoken");

function doSignup(req, resp) {
    let utype = req.body.utype;
    let emailid = req.body.emailid;
    let password = req.body.pwd;

    if (!utype || !emailid || !password) {
        return resp.status(400).json({
            status: false,
            msg: "User type, email and password are required"
        });
    }

    let hashedPassword = crypto.createHash("md5").update(password).digest("hex");

    let doc = new UserColRef({
        utype: utype,
        emailid: emailid,
        pwd: hashedPassword
    });


    doc.save()
        .then(() => {
            resp.status(201).json({
                status: true,
                msg: "Account created successfully"
            });
        })
        .catch((err) => {
            if (err.code === 11000) {
                return resp.status(409).json({
                    status: false,
                    msg: "Email already registered"
                });
            }

            resp.status(500).json({
                status: false,
                msg: err.message
            });
        });

        let jtoken = jwt.sign({emailid:req.body.emailid}, process.env.sec_key,{expiresIn: "5m"});
}

function doLogin(req, resp){
    let emailid = req.body.emailid;
    let password = req.body.pwd;

    if(!emailid || !password){
        return resp.status(400).json({
            status: false,
            msg: "Email and password are required"
        });
    }

    let hashedPassword = crypto.createHash("md5").update(password).digest("hex");

    UserColRef.findOne({
        emailid : emailid.toLowerCase().trim(),
        pwd: hashedPassword
    }).then((result) => {
        if(result){
            resp.json({status: true, msg : "Login successfully", utype: result.utype});
        } else {
            resp.status(401).json({status: false, msg: "Invalid email or password"});
        }
    }).catch((err) => {
        resp.status(500).json({
            status: false, msg: err.message
        });
    });
}


module.exports = { doSignup, doLogin };





