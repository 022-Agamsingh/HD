import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type : String ,
            required : true ,
        } ,
        DOB:{
            type: Date,
            required: true,
        },
        email : {
            type : String ,
            required: true,
            unique: true
        },
        notes : [{
            type: mongoose.Schema.Types.ObjectId,
            ref : "Note",
        }]
    },
    {
        timestamps: true 
    }
)

export default mongoose.model("User", userSchema);