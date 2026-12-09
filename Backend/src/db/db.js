require('dotenv').config()
const mongoose = require('mongoose')
require("node:dns/promises").setServers(["1.1.1.1", "8.8.8.8"]);

async function connectDB() {
    try {

        await mongoose.connect(process.env.MONGO_URI)
        console.log('Database is connect successfully')
        
    } catch (error) {

        console.log("something went wrong",error)
        
    }
    
}

module.exports=connectDB