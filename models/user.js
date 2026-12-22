const mongoose= require('mongoose');
const Schema= mongoose.Schema;
const UserSchema=new Schema({
    name:{
        type:String,
        required:true,
    },
    email:{
        type:String,
        required:true,
        unique: true,
    },
    phone:{
        type: Number,
        required:true,
    },
    password:{
        type:String,
        required:true,
    },
    isAdmin: {
        type: Boolean,
        default: false
    },
    resetPasswordToken: {
        type: String
    },
    resetPasswordExpires: {
        type: Date
    }
});


const userModel= mongoose.model('User',UserSchema);
module.exports=userModel;
