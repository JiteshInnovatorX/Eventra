require('dotenv').config();//reading .env file

var express = require("express");
var cors = require("cors");

let app = express();

app.use(cors(
    {origin:"https://eventra-frontend-gl2nno40a-jitesh-c23a.vercel.app",credentials:true}
));

app.use(express.json());
app.use(express.urlencoded({ extended: true })); //convert POST data to JSON object

var userRouter = require("./routers/routerUser");
var paymentRouter = require("./routers/routerPayment");
var vendorRouter = require("./routers/routerVendor");
var citizenRouter = require("./routers/routerCitizen");
var eventRouter = require("./routers/routerEvent");
var usersRouter = require("./routers/routerUsers");

var {doMongooseConnection}=require("./config/mongooseConnect");

var fileuploader=require("express-fileupload");
app.use(fileuploader());

doMongooseConnection();


app.use("/user",userRouter);
app.use("/payment",paymentRouter);
app.use("/vendor", vendorRouter);
app.use("/citizen",citizenRouter);
app.use("/event", eventRouter);
app.use("/users", usersRouter);

app.listen(2002, function(req,resp){
    console.log("Server Started");
})

