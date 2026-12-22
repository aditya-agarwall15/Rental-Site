
const mongoose= require('mongoose');
const Schema= mongoose.Schema;
const AdminSchema=new Schema({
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
 
});
const AdminModel= mongoose.model('User',AdminSchema);
module.exports=AdminModel;
