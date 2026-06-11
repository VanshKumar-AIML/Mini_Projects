const mongoose = require("mongoose");
const connect = mongoose.connect("mongodb://localhost:27017/d");

//to check connection
connect.then(() => {
    console.log("connected");
});

connect.catch( () => {
    console.log("not connected");
});

//creating schema
const LoginSchema = new mongoose.Schema({
    name:{
        type:String,
        required: true
    },
    password:{
        type:String,
        required: true
    }
});

//collection
const collection = new mongoose.model("c", LoginSchema,"c");

module.exports = collection;