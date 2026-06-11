const express = require("express");
const path = require("path");
const bcrypt = require("bcrypt");
const collection = require("./config"); 

const app = express();
//convert data to json
app.use(express.json());
app.use(express.urlencoded({extended: false}));
app.set('views', path.join(__dirname, '../views'));
app.set('view engine','ejs')
app.get("/",(req,res) =>{
    res.render("login");
});

app.get("/signup",(req,res) => {
    res.render("signup");
});

// Register 
app.post("/signup1",async (req,res) =>{
res.send("hello")
    const data ={
        name: req.body.username,
        password: req.body.password
    }

    const userdata = await collection.insertMany(data);
    console.log(userdata);
});

const port= 5000;

app.listen(port, () =>{
    console.log("server running");
});