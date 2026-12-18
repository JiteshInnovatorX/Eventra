require('dotenv').config();//reading .env file

var express = require("express");
var cors = require("cors");

let app = express();

const allowedOrigins = [
    "https://eventra-frontend-nine.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173"
];

if (process.env.FRONTEND_URL) {
    const envOrigin = process.env.FRONTEND_URL.trim().replace(/\/+$/, "");
    if (!allowedOrigins.includes(envOrigin)) {
        allowedOrigins.push(envOrigin);
    }
}

const corsOptions = {
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        const normalized = origin.trim().replace(/\/+$/, "");
        if (
            allowedOrigins.includes(normalized) ||
            /^http:\/\/localhost:\d+$/.test(normalized) ||
            /^http:\/\/127\.0\.0\.1:\d+$/.test(normalized)
        ) {
            return callback(null, true);
        }
        return callback(null, false);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: false,
    optionsSuccessStatus: 204
};

app.use(cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true })); //convert POST data to JSON object

var userRouter = require("./routers/routerUser");
var paymentRouter = require("./routers/routerPayment");
var vendorRouter = require("./routers/routerVendor");
var citizenRouter = require("./routers/routerCitizen");
var eventRouter = require("./routers/routerEvent");
var usersRouter = require("./routers/routerUsers");
var adminRouter = require("./routers/routerAdmin");
var favouriteRouter = require("./routers/routerFavourite");
var ratingRouter = require("./routers/routerRating");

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
app.use("/favourite", favouriteRouter);
app.use("/rating", ratingRouter);

const PORT = process.env.PORT || 2002;
app.listen(PORT, function () {
    console.log("Server Started on port " + PORT);
});
