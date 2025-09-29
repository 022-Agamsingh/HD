import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import bodyParser from "body-parser";
import dbConnect from "./config/database.js";
import routes from "./routes/router.js";
dotenv.config();

const app = express();

app.use(express.json());

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());

dbConnect();
app.use("/", routes);

app.get("/", (req, res) => {
    res.send("this is Homepage trial on 3000 port");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`server listen at ${PORT}`);
});


app.get("/check", function checkCookie(req, res) {
    console.log("cookies", req.cookies);
    res.json({
        cookie: req.cookies,
    })
})

app.get("/set", (req, res) => {
    console.log("seted cookies");
    res.cookie("age", 25);
    res.send("cookies set")
})