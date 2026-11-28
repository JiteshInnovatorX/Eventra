require('dotenv').config();//reading .env file

var express = require("express");
var cors = require("cors");

let app = express();

const allowedOrigins = [
    "https://eventra-frontend-gl2nno40a-jitesh-c23a.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173"
];

if (process.env.FRONTEND_URL) {
    allowedOrigins.push(process.env.FRONTEND_URL);
}

app.use(cors({
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin)) {
            return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true })); //convert POST data to JSON object

var userRouter = require("./routers/routerUser");
var paymentRouter = require("./routers/routerPayment");
var vendorRouter = require("./routers/routerVendor");
var citizenRouter = require("./routers/routerCitizen");
var eventRouter = require("./routers/routerEvent");
var usersRouter = require("./routers/routerUsers");
var adminRouter = require("./routers/routerAdmin");

var { doMongooseConnection } = require("./config/mongooseConnect");
var { seedAdmin } = require("./config/seedAdmin");

var fileuploader = require("express-fileupload");
app.use(fileuploader());

doMongooseConnection();
seedAdmin();

app.use("/user", userRouter);
app.use("/payment", paymentRouter);
app.use("/vendor", vendorRouter);
app.use("/citizen", citizenRouter);
app.use("/event", eventRouter);
app.use("/users", usersRouter);
app.use("/admin", adminRouter);

const PORT = process.env.PORT || 2002;
app.listen(PORT, function () {
    console.log("Server Started on port " + PORT);
});
