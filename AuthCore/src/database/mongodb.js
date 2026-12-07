
import mongoose from "mongoose"

import env from "../config/env.js"


const connectMongoDB = async () => {


    try {

        mongoose.set("strictQuery", true)

       await mongoose.connect(env.MONGODB_URI, {
            serverSelectionTimeoutMS:5000,
            socketTimeoutMS:45000
        })
          console.log("MongoDB connected successfully.")
        
    } catch (error) {

         console.error("MongoDB connection failed:", error.message)
         throw error
        
    }
    
}

const disconnectMongoDB = async () => {

    try {
        await mongoose.disconnect()
        console.log("MongoDB disconnected successfully")
        
    } catch (error) {
        console.error("MongoDB disconnection failed:", error.message)
        throw error


        
    }
    
}


mongoose.connection.on("disconnected", () => {
  console.warn("MongoDB connection lost.");
});

mongoose.connection.on("error", (error) => {
  console.error("MongoDB error:", error.message);
});

export {
  connectMongoDB,
  disconnectMongoDB
};