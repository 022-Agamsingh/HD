import mongoose from "mongoose";
import 'dotenv/config';

const dbConnect = () => {
    mongoose.connect(process.env.MONGODB_URI,)
    .then(() => { console.log("mongoose is connected"); })
    .catch((error) => { console.log(`error while connecting with db ${error}`); })
}

export default dbConnect;
