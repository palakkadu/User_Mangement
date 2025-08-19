const mongoose=require("mongoose")

const usersSchema=mongoose.Schema({
    userName: {
        type:String,
        required:true,
    },
    userEmail: {
        type:String,
        required:true,
        unique:true
    },
    userPhone: {
        type:String,
        required:true,
    },
    userPassword: {
        type:String,
        required:true,
    },
    userAge:{
        type:Number,

    },
    userProfile:{
        type:String,
        required:true,
    }
    

    



});

module.exports=mongoose.model("users",usersSchema,'users')